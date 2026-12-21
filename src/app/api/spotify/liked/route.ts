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
    const tracks = await spotify.getAllLikedTracks();

    const response = NextResponse.json({ total: tracks.length, tracks });

    if (resolution.cookieUpdates) {
      applyTokenCookies(response, resolution.cookieUpdates);
    }

    return response;
  } catch (error) {
    console.error(
      "[GET /api/spotify/liked]",
      error instanceof Error ? error.message : error
    );
    return spotifyErrorResponse(
      error,
      "No se pudieron cargar tus canciones de Spotify."
    );
  }
}
