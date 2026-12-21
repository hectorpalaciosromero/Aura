import crypto from "node:crypto";
import { getConfig, COOKIE_NAMES } from "@/lib/config";
import {
  AppError,
  type SpotifyTrack,
  type SpotifyUserProfile,
  type SpotifyTokenPayload,
  type CreatePlaylistResult,
} from "@/lib/types";

const SPOTIFY_API = "https://api.spotify.com/v1";
const SPOTIFY_AUTH = "https://accounts.spotify.com";
const BATCH_SIZE = 50;
const PLAYLIST_BATCH_SIZE = 100;
const MAX_RATE_LIMIT_RETRIES = 2;
const MAX_RETRY_WAIT_SECONDS = 5;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getBasicAuthHeader(clientId: string, clientSecret: string): string {
  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  return `Basic ${credentials}`;
}

// Spotify API Client (Personal Tier OpenAPI compliant).
// Encapsula red, paginación automática y manejo de cuotas/rate limits.
export class SpotifyService {
  private token: string;

  constructor(token: string) {
    this.token = token;
  }

  static generateState(): string {
    return crypto.randomBytes(16).toString("hex");
  }

  // Intercambia el auth code por tokens. Solo se llama una vez en el callback de OAuth.
  static async exchangeCode(code: string): Promise<SpotifyTokenPayload> {
    const config = getConfig();

    const response = await fetch(`${SPOTIFY_AUTH}/api/token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: getBasicAuthHeader(
          config.spotify.clientId,
          config.spotify.clientSecret
        ),
      },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: config.spotify.redirectUri,
      }),
    });

    if (!response.ok) {
      throw AppError.spotifyError(
        "No se pudo completar la autenticación con Spotify.",
        response.status,
        "TOKEN_EXCHANGE_FAILED"
      );
    }

    return response.json();
  }

  static async refreshAccessToken(
    refreshToken: string
  ): Promise<SpotifyTokenPayload> {
    const config = getConfig();

    const response = await fetch(`${SPOTIFY_AUTH}/api/token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: getBasicAuthHeader(
          config.spotify.clientId,
          config.spotify.clientSecret
        ),
      },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: refreshToken,
      }),
    });

    if (!response.ok) {
      throw AppError.spotifyError(
        "Tu sesión de Spotify expiró. Inicia sesión nuevamente.",
        401,
        "TOKEN_REFRESH_FAILED"
      );
    }

    return response.json();
  }

  static getAuthorizationUrl(scopes: readonly string[], state: string): string {
    const config = getConfig();

    const params = new URLSearchParams({
      response_type: "code",
      client_id: config.spotify.clientId,
      scope: scopes.join(" "),
      redirect_uri: config.spotify.redirectUri,
      state,
      show_dialog: "true",
    });

    return `${SPOTIFY_AUTH}/authorize?${params.toString()}`;
  }

  static getCookieOptions(maxAge: number) {
    const config = getConfig();
    return {
      httpOnly: true,
      secure: config.isProduction,
      sameSite: "lax" as const,
      maxAge,
      path: "/",
    };
  }

  private async request<T>(
    endpoint: string,
    init?: RequestInit,
    attempt = 0
  ): Promise<T> {
    const url = endpoint.startsWith("http") ? endpoint : `${SPOTIFY_API}${endpoint}`;

    const response: Response = await fetch(url, {
      ...init,
      headers: {
        Authorization: `Bearer ${this.token}`,
        ...init?.headers,
      },
    });

    if (response.ok) {
      return response.json();
    }

    const status = response.status;
    const rawBody = await response.text().catch(() => "");
    let parsedError: {
      error?: { status?: number; message?: string; reason?: string };
    } = {};

    try {
      parsedError = rawBody ? JSON.parse(rawBody) : {};
    } catch {
      parsedError = {};
    }

    const reason = parsedError.error?.reason;
    const apiMessage = parsedError.error?.message;

    if (status === 429) {
      const retryAfterHeader = response.headers.get("Retry-After");
      const parsedRetry = retryAfterHeader
        ? Number.parseInt(retryAfterHeader, 10)
        : NaN;
      const retryAfter = Number.isFinite(parsedRetry) && parsedRetry > 0
        ? parsedRetry
        : undefined;

      // Personal tier rule: never auto-retry on QUOTA_EXCEEDED.
      if (reason === "QUOTA_EXCEEDED") {
        throw AppError.spotifyError(
          "Se alcanzó la cuota de peticiones de la app en Spotify (QUOTA_EXCEEDED). Espera a que se restablezca antes de volver a intentar.",
          429,
          "QUOTA_EXCEEDED",
          retryAfter
        );
      }

      if (
        attempt < MAX_RATE_LIMIT_RETRIES &&
        retryAfter !== undefined &&
        retryAfter <= MAX_RETRY_WAIT_SECONDS
      ) {
        await sleep(retryAfter * 1000);
        return this.request<T>(endpoint, init, attempt + 1);
      }

      throw AppError.spotifyError(
        retryAfter
          ? `Spotify limitó temporalmente las peticiones. Intenta de nuevo en ${retryAfter}s.`
          : "Demasiadas peticiones a Spotify. Espera unos segundos e intenta de nuevo.",
        429,
        "RATE_LIMITED",
        retryAfter
      );
    }

    if (status === 403) {
      throw AppError.spotifyError(
        "Acceso denegado por Spotify (403). Verifica que el dueño de la app tenga Spotify Premium activo, que tu cuenta esté autorizada en User Management (máx. 5 usuarios) y que hayas aceptado los permisos.",
        403,
        "SPOTIFY_FORBIDDEN"
      );
    }

    if (status === 401) {
      throw AppError.spotifyError(
        "Tu sesión de Spotify expiró o fue revocada. Vuelve a iniciar sesión.",
        401,
        "SPOTIFY_UNAUTHORIZED"
      );
    }

    throw AppError.spotifyError(
      apiMessage || `Error de Spotify API (${status})`,
      status,
      "SPOTIFY_API_ERROR"
    );
  }

  async getProfile(): Promise<SpotifyUserProfile> {
    const data = await this.request<{
      id: string;
      display_name: string | null;
      email?: string;
      images?: Array<{ url: string }>;
      country?: string;
      product?: string;
    }>("/me");

    return {
      id: data.id,
      name: data.display_name || "Usuario de Spotify",
      email: data.email,
      image: data.images?.[0]?.url || "",
      country: data.country,
      product: data.product,
    };
  }

  // Trae todas las Liked Songs. Spotify limita a 50 por request, así que paginamos hasta agotar el cursor.
  async getAllLikedTracks(): Promise<SpotifyTrack[]> {
    interface LikedTracksPage {
      items: Array<{
        added_at: string;
        track: {
          id: string;
          name: string;
          artists?: Array<{ name: string }>;
          album?: {
            name?: string;
            images?: Array<{ url: string }>;
          };
          duration_ms: number;
          uri: string;
          preview_url?: string | null;
        } | null;
      }>;
      next: string | null;
    }

    const tracks: SpotifyTrack[] = [];
    let nextUrl: string | null = `/me/tracks?limit=${BATCH_SIZE}`;

    while (nextUrl) {
      const data: LikedTracksPage = await this.request<LikedTracksPage>(nextUrl);

      for (const item of data.items) {
        const t = item.track;
        if (!t?.id || !t?.uri) continue;

        tracks.push({
          id: t.id,
          name: t.name,
          artist: t.artists?.map((a) => a.name).join(", ") || "Artista desconocido",
          album: t.album?.name || "",
          albumArt: t.album?.images?.[0]?.url || "",
          albumArtSmall:
            t.album?.images?.[2]?.url || t.album?.images?.[0]?.url || "",
          duration_ms: t.duration_ms,
          uri: t.uri,
          added_at: item.added_at,
          preview_url: t.preview_url ?? null,
        });
      }

      nextUrl = data.next;
    }

    return tracks;
  }

  // Crea playlist con POST /me/playlists y agrega ítems con POST /playlists/{id}/items (Personal Tier OpenAPI).
  async createPlaylist(
    name: string,
    description: string,
    trackUris: string[]
  ): Promise<CreatePlaylistResult> {
    const playlist = await this.request<{
      id: string;
      name: string;
      external_urls: { spotify: string };
    }>("/me/playlists", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        description: description || "Creada por Aura",
        public: false,
      }),
    });

    for (let i = 0; i < trackUris.length; i += PLAYLIST_BATCH_SIZE) {
      const batch = trackUris.slice(i, i + PLAYLIST_BATCH_SIZE);
      await this.request(`/playlists/${playlist.id}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uris: batch }),
      });
    }

    return {
      id: playlist.id,
      name: playlist.name,
      url: playlist.external_urls.spotify,
      trackCount: trackUris.length,
    };
  }
}

export function extractToken(cookies: {
  get(name: string): { value: string } | undefined;
}): string | null {
  return cookies.get(COOKIE_NAMES.ACCESS_TOKEN)?.value || null;
}

export function extractRefreshToken(cookies: {
  get(name: string): { value: string } | undefined;
}): string | null {
  return cookies.get(COOKIE_NAMES.REFRESH_TOKEN)?.value || null;
}
