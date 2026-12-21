import { NextRequest, NextResponse } from "next/server";
import { SpotifyService } from "@/lib/spotify";
import {
  resolveToken,
  applyTokenCookies,
  unauthorizedResponse,
  spotifyErrorResponse,
} from "@/lib/auth";
import type { CreatePlaylistRequest } from "@/lib/types";

export async function POST(request: NextRequest) {
  const resolution = await resolveToken(request);

  if (!resolution) {
    return unauthorizedResponse();
  }

  try {
    const body: CreatePlaylistRequest = await request.json();

    if (!body.name?.trim()) {
      return NextResponse.json(
        { error: "El nombre de la playlist es obligatorio.", code: "VALIDATION_ERROR" },
        { status: 400 }
      );
    }

    if (!body.trackUris?.length) {
      return NextResponse.json(
        { error: "Se requiere al menos una canción.", code: "VALIDATION_ERROR" },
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
    console.error(
      "[POST /api/spotify/playlist]",
      error instanceof Error ? error.message : error
    );
    return spotifyErrorResponse(
      error,
      "No se pudo crear la playlist en Spotify."
    );
  }
}
