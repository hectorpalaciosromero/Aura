import { NextRequest, NextResponse } from "next/server";
import { SpotifyService } from "@/lib/spotify";
import {
  resolveToken,
  applyTokenCookies,
  unauthorizedResponse,
  spotifyErrorResponse,
} from "@/lib/auth";

export async function GET(request: NextRequest) {
  const resolution = await resolveToken(request);

  if (!resolution) {
    return unauthorizedResponse();
  }

  try {
    const spotify = new SpotifyService(resolution.token);
    const profile = await spotify.getProfile();

    const response = NextResponse.json(profile);

    if (resolution.cookieUpdates) {
      applyTokenCookies(response, resolution.cookieUpdates);
    }

    return response;
  } catch (error) {
    console.error(
      "[GET /api/spotify/me]",
      error instanceof Error ? error.message : error
    );
    return spotifyErrorResponse(
      error,
      "No se pudo conectar con tu cuenta de Spotify."
    );
  }
}
