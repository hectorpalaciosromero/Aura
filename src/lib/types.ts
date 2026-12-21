// Single source of truth para los tipos del dominio
// Si se modifica algo aquí, TypeScript se queja en el resto de la app

export interface SpotifyTrack {
  id: string;
  name: string;
  artist: string;
  album: string;
  albumArt: string;
  albumArtSmall: string;
  duration_ms: number;
  uri: string;
  added_at: string;
  preview_url: string | null;
}

export interface SpotifyUserProfile {
  id: string;
  name: string;
  email?: string;
  image: string;
  country?: string;
  product?: string;
}

export interface SpotifyTokenPayload {
  access_token: string;
  refresh_token?: string;
  token_type: string;
  expires_in: number;
  scope: string;
}

export interface SpotifyPaginatedResponse<T> {
  items: T[];
  next: string | null;
  total: number;
  limit: number;
  offset: number;
}

export interface CurationRequest {
  prompt: string;
  tracks: SpotifyTrack[];
}

export interface CurationResult {
  playlistName: string;
  description: string;
  tracks: SpotifyTrack[];
  mood: string;
  explanation: string;
  totalAnalyzed: number;
}

export interface GeminiCurationResponse {
  playlistName: string;
  description: string;
  trackIndices: number[];
  mood: string;
  explanation: string;
}

export interface CreatePlaylistRequest {
  name: string;
  description: string;
  trackUris: string[];
}

export interface CreatePlaylistResult {
  id: string;
  name: string;
  url: string;
  trackCount: number;
}

export class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number = 500,
    public readonly code: string = "INTERNAL_ERROR",
    public readonly retryAfter?: number
  ) {
    super(message);
    this.name = "AppError";
  }

  static unauthorized(message = "Not authenticated") {
    return new AppError(message, 401, "UNAUTHORIZED");
  }

  static badRequest(message: string) {
    return new AppError(message, 400, "BAD_REQUEST");
  }

  static spotifyError(
    message: string,
    status: number,
    code = "SPOTIFY_API_ERROR",
    retryAfter?: number
  ) {
    return new AppError(message, status, code, retryAfter);
  }
}
