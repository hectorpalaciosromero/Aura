import { NextRequest, NextResponse } from "next/server";
import { SpotifyService } from "@/lib/spotify";
import { resolveToken, applyTokenCookies } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const resolution = await resolveToken(request);

  if (!resolution) {
    return NextResponse.json(
      { error: "Not authenticated", code: "UNAUTHORIZED" },
      { status: 401 }
    );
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
    const status = (error as { statusCode?: number }).statusCode || 500;
    console.error("[GET /api/spotify/liked]", error);
    return NextResponse.json(
      { error: "Failed to fetch library", code: "SPOTIFY_API_ERROR" },
      { status }
    );
  }
}
