import { NextRequest, NextResponse } from "next/server";
import { SpotifyService, extractToken, extractRefreshToken } from "@/lib/spotify";
import { COOKIE_NAMES } from "@/lib/config";
import { AppError } from "@/lib/types";

// Resuelve la sesión del usuario en cada request.
// Si el access token expiró, hace silent refresh contra Spotify y devuelve las cookies nuevas.
export interface TokenResolution {
  token: string;
  cookieUpdates?: {
    accessToken: string;
    expiresIn: number;
    refreshToken?: string;
  };
}

export async function resolveToken(
  request: NextRequest
): Promise<TokenResolution | null> {
  const accessToken = extractToken(request.cookies);

  if (accessToken) {
    return { token: accessToken };
  }

  const refreshToken = extractRefreshToken(request.cookies);
  if (!refreshToken) {
    return null;
  }

  try {
    const tokenData = await SpotifyService.refreshAccessToken(refreshToken);

    return {
      token: tokenData.access_token,
      cookieUpdates: {
        accessToken: tokenData.access_token,
        expiresIn: tokenData.expires_in,
        refreshToken: tokenData.refresh_token,
      },
    };
  } catch (error) {
    console.error("[Token Refresh] Silent refresh failed:", error);
    return null;
  }
}

// Inyecta las cookies actualizadas en la respuesta cuando hubo silent refresh.
export function applyTokenCookies(
  response: NextResponse,
  updates: NonNullable<TokenResolution["cookieUpdates"]>
): void {
  response.cookies.set(
    COOKIE_NAMES.ACCESS_TOKEN,
    updates.accessToken,
    SpotifyService.getCookieOptions(updates.expiresIn)
  );

  if (updates.refreshToken) {
    response.cookies.set(
      COOKIE_NAMES.REFRESH_TOKEN,
      updates.refreshToken,
      SpotifyService.getCookieOptions(60 * 60 * 24 * 30)
    );
  }
}

export function clearAuthCookies(response: NextResponse): void {
  response.cookies.delete(COOKIE_NAMES.ACCESS_TOKEN);
  response.cookies.delete(COOKIE_NAMES.REFRESH_TOKEN);
  response.cookies.delete(COOKIE_NAMES.OAUTH_STATE);
}

export function unauthorizedResponse(
  message = "No autenticado. Inicia sesión con Spotify."
): NextResponse {
  const response = NextResponse.json(
    { error: message, code: "UNAUTHORIZED" },
    { status: 401 }
  );
  clearAuthCookies(response);
  return response;
}

export function spotifyErrorResponse(
  error: unknown,
  fallbackMessage: string
): NextResponse {
  const status = error instanceof AppError
    ? error.statusCode
    : (error as { statusCode?: number }).statusCode || 500;
  const code = error instanceof AppError
    ? error.code
    : (error as { code?: string }).code || "SPOTIFY_API_ERROR";
  const retryAfter = error instanceof AppError ? error.retryAfter : undefined;
  const message =
    error instanceof AppError ? error.message : fallbackMessage;

  const response = NextResponse.json(
    {
      error: message,
      code,
      ...(retryAfter !== undefined ? { retryAfter } : {}),
    },
    { status }
  );

  if (status === 401) {
    clearAuthCookies(response);
  }

  return response;
}
