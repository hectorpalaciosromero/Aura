import { NextRequest, NextResponse } from "next/server";
import { SpotifyService } from "@/lib/spotify";
import { resolveToken, applyTokenCookies } from "@/lib/auth";
import type { CreatePlaylistRequest } from "@/lib/types";

export async function POST(request: NextRequest) {
  const resolution = await resolveToken(request);

  if (!resolution) {
    return NextResponse.json(
      { error: "Not authenticated", code: "UNAUTHORIZED" },
      { status: 401 }
    );
  }

  try {
    const body: CreatePlaylistRequest = await request.json();

    if (!body.name?.trim()) {
      return NextResponse.json(
        { error: "Playlist name is required", code: "VALIDATION_ERROR" },
        { status: 400 }
      );
    }

    if (!body.trackUris?.length) {
      return NextResponse.json(
        { error: "At least one track URI is required", code: "VALIDATION_ERROR" },
        { status: 400 }
      );
    }

    const spotify = new SpotifyService(resolution.token);
    const result = await spotify.createPlaylist(
      body.name.trim(),
      body.description || "",
      body.trackUris
    );

    const response = NextResponse.json(result, { status: 201 });

    if (resolution.cookieUpdates) {
      applyTokenCookies(response, resolution.cookieUpdates);
    }

    return response;
  } catch (error) {
    console.error("[POST /api/spotify/playlist]", error);
    return NextResponse.json(
      { error: "Failed to create playlist", code: "SPOTIFY_API_ERROR" },
      { status: 500 }
    );
  }
}
