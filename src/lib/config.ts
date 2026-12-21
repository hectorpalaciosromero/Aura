// Validador estricto de env vars.
// Si falta algo o quedaron placeholders en .env.local, falla rápido con un mensaje claro.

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

const DEFAULT_REDIRECT_URI = "http://127.0.0.1:3000/api/auth/callback";
const DEFAULT_BASE_URL = "http://127.0.0.1:3000";

function isPlaceholder(value: string): boolean {
  const normalized = value.trim().toLowerCase();
  return (
    normalized.startsWith("your_") ||
    normalized.includes("_here") ||
    normalized === "changeme"
  );
}

function requireEnv(key: string): string {
  const value = process.env[key]?.trim();
  if (!value) {
    throw new Error(
      `Missing required environment variable: ${key}. Check your .env.local file.`
    );
  }
  if (isPlaceholder(value)) {
    throw new Error(
      `Placeholder value detected for ${key}. Configure your real credential in .env.local.`
    );
  }
  return value;
}

function validateRedirectUri(rawUri: string): string {
  let parsed: URL;
  try {
    parsed = new URL(rawUri);
  } catch {
    throw new Error(
      "Invalid SPOTIFY_REDIRECT_URI. Expected a valid URL such as http://127.0.0.1:3000/api/auth/callback."
    );
  }

  // Spotify disallow-lists literal "localhost" and requires HTTPS outside loopback IPs.
  if (parsed.hostname === "localhost") {
    throw new Error(
      "Invalid SPOTIFY_REDIRECT_URI: Spotify does not allow 'localhost'. Use http://127.0.0.1:3000/api/auth/callback instead."
    );
  }

  const isLoopback = parsed.hostname === "127.0.0.1" || parsed.hostname === "[::1]";
  if (parsed.protocol !== "https:" && !(isLoopback && parsed.protocol === "http:")) {
    throw new Error(
      "Invalid SPOTIFY_REDIRECT_URI: Use https:// in production or http://127.0.0.1:<port>/... locally."
    );
  }

  return rawUri;
}

let _config: AppConfig | null = null;

export function getConfig(): AppConfig {
  if (_config) return _config;

  const rawGeminiKey = process.env.GEMINI_API_KEY?.trim() || null;

  _config = {
    spotify: {
      clientId: requireEnv("SPOTIFY_CLIENT_ID"),
      clientSecret: requireEnv("SPOTIFY_CLIENT_SECRET"),
      redirectUri: validateRedirectUri(
        process.env.SPOTIFY_REDIRECT_URI?.trim() || DEFAULT_REDIRECT_URI
      ),
    },
    geminiApiKey:
      rawGeminiKey && !isPlaceholder(rawGeminiKey) ? rawGeminiKey : null,
    isProduction: process.env.NODE_ENV === "production",
    baseUrl: process.env.NEXT_PUBLIC_BASE_URL?.trim() || DEFAULT_BASE_URL,
  };

  return _config;
}

export const SPOTIFY_SCOPES = [
  "user-library-read",
  "playlist-modify-private",
] as const;

export const COOKIE_NAMES = {
  ACCESS_TOKEN: "spotify_access_token",
  REFRESH_TOKEN: "spotify_refresh_token",
  OAUTH_STATE: "spotify_oauth_state",
} as const;
