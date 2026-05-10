// Validador estricto de env vars.
// Si falta algo en .env.local, explota al arrancar en vez de fallar silenciosamente en producción.

interface SpotifyConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}

interface AppConfig {
  spotify: SpotifyConfig;
  geminiApiKey: string | null;
  isProduction: boolean;
  baseUrl: string;
}

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(
      `Missing required environment variable: ${key}. Check your .env.local file.`
    );
  }
  return value;
}

let _config: AppConfig | null = null;

export function getConfig(): AppConfig {
  if (_config) return _config;

  _config = {
    spotify: {
      clientId: requireEnv("SPOTIFY_CLIENT_ID"),
      clientSecret: requireEnv("SPOTIFY_CLIENT_SECRET"),
      redirectUri:
        process.env.SPOTIFY_REDIRECT_URI ||
        "http://localhost:3000/api/auth/callback",
    },
    geminiApiKey: process.env.GEMINI_API_KEY || null,
    isProduction: process.env.NODE_ENV === "production",
    baseUrl: process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000",
  };

  return _config;
}

export const SPOTIFY_SCOPES = [
  "user-library-read",
  "playlist-modify-public",
  "playlist-modify-private",
  "user-read-private",
  "user-read-email",
  "user-top-read",
] as const;

export const COOKIE_NAMES = {
  ACCESS_TOKEN: "spotify_access_token",
  REFRESH_TOKEN: "spotify_refresh_token",
} as const;
