import { getConfig, COOKIE_NAMES } from "@/lib/config";
import type {
  SpotifyTrack,
  SpotifyUserProfile,
  SpotifyTokenPayload,
  CreatePlaylistResult,
  AppError,
} from "@/lib/types";

const SPOTIFY_API = "https://api.spotify.com/v1";
const SPOTIFY_AUTH = "https://accounts.spotify.com";
const BATCH_SIZE = 50;
const PLAYLIST_BATCH_SIZE = 100;

// Spotify API Client.
// Encapsula red, paginación automática y rate limiting
export class SpotifyService {
  private token: string;

  constructor(token: string) {
    this.token = token;
  }

  // Intercambia el auth code por tokens. Solo se llama una vez en el callback de OAuth
  static async exchangeCode(code: string): Promise<SpotifyTokenPayload> {
    const config = getConfig();

    const response = await fetch(`${SPOTIFY_AUTH}/api/token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: `Basic ${btoa(
          `${config.spotify.clientId}:${config.spotify.clientSecret}`
        )}`,
      },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: config.spotify.redirectUri,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw Object.assign(new Error("Token exchange failed"), {
        statusCode: response.status,
        code: "TOKEN_EXCHANGE_FAILED",
        details: error,
      });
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
        Authorization: `Basic ${btoa(
          `${config.spotify.clientId}:${config.spotify.clientSecret}`
        )}`,
      },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: refreshToken,
      }),
    });

    if (!response.ok) {
      throw Object.assign(new Error("Token refresh failed"), {
        statusCode: 401,
        code: "TOKEN_REFRESH_FAILED",
      });
    }

    return response.json();
  }

  static getAuthorizationUrl(scopes: readonly string[]): string {
    const config = getConfig();

    const params = new URLSearchParams({
      response_type: "code",
      client_id: config.spotify.clientId,
      scope: scopes.join(" "),
      redirect_uri: config.spotify.redirectUri,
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

  private async request<T>(endpoint: string, init?: RequestInit): Promise<T> {
    const url = endpoint.startsWith("http") ? endpoint : `${SPOTIFY_API}${endpoint}`;

    const response: Response = await fetch(url, {
      ...init,
      headers: {
        Authorization: `Bearer ${this.token}`,
        ...init?.headers,
      },
    });

    if (!response.ok) {
      const status = response.status;
      const body = await response.text().catch(() => "");
      throw Object.assign(
        new Error(`Spotify API ${status}: ${body.slice(0, 200)}`),
        { statusCode: status, code: "SPOTIFY_API_ERROR" }
      ) as AppError;
    }

    return response.json();
  }

  async getProfile(): Promise<SpotifyUserProfile> {
    const data = await this.request<{
      id: string;
      display_name: string;
      email: string;
      images: Array<{ url: string }>;
      country: string;
      product: string;
    }>("/me");

    return {
      id: data.id,
      name: data.display_name,
      email: data.email,
      image: data.images?.[0]?.url || "",
      country: data.country,
      product: data.product,
    };
  }

  // Trae todas las Liked Songs. Spotify limita a 50 por request, así que paginamos hasta agotar el cursor
  async getAllLikedTracks(): Promise<SpotifyTrack[]> {
    interface LikedTracksPage {
      items: Array<{
        added_at: string;
        track: {
          id: string;
          name: string;
          artists: Array<{ name: string }>;
          album: {
            name: string;
            images: Array<{ url: string }>;
          };
          duration_ms: number;
          uri: string;
          preview_url: string | null;
        };
      }>;
      next: string | null;
    }

    const tracks: SpotifyTrack[] = [];
    let nextUrl: string | null = `/me/tracks?limit=${BATCH_SIZE}`;

    while (nextUrl) {
      const data: LikedTracksPage = await this.request<LikedTracksPage>(nextUrl);

      for (const item of data.items) {
        const t = item.track;
        tracks.push({
          id: t.id,
          name: t.name,
          artist: t.artists.map((a) => a.name).join(", "),
          album: t.album.name,
          albumArt: t.album.images?.[0]?.url || "",
          albumArtSmall: t.album.images?.[2]?.url || t.album.images?.[0]?.url || "",
          duration_ms: t.duration_ms,
          uri: t.uri,
          added_at: item.added_at,
          preview_url: t.preview_url,
        });
      }

      nextUrl = data.next;
    }

    return tracks;
  }

  // Crea playlist y adjunta tracks. Spotify solo acepta 100 URIs por request, así que hacemos batches
  async createPlaylist(
    name: string,
    description: string,
    trackUris: string[]
  ): Promise<CreatePlaylistResult> {
    const profile = await this.getProfile();

    const playlist = await this.request<{
      id: string;
      name: string;
      external_urls: { spotify: string };
    }>(`/users/${profile.id}/playlists`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        description: description || "Creada por Aura ✨",
        public: false,
      }),
    });

    for (let i = 0; i < trackUris.length; i += PLAYLIST_BATCH_SIZE) {
      const batch = trackUris.slice(i, i + PLAYLIST_BATCH_SIZE);
      await this.request(`/playlists/${playlist.id}/tracks`, {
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
