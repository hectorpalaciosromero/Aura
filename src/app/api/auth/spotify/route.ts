import { NextRequest, NextResponse } from "next/server";
import { SpotifyService } from "@/lib/spotify";
import { COOKIE_NAMES, SPOTIFY_SCOPES } from "@/lib/config";

export async function GET(request: NextRequest) {
  try {
    const state = SpotifyService.generateState();
    const url = SpotifyService.getAuthorizationUrl(SPOTIFY_SCOPES, state);
    const response = NextResponse.redirect(url);

    response.cookies.set(
      COOKIE_NAMES.OAUTH_STATE,
      state,
      SpotifyService.getCookieOptions(60 * 10)
    );

    return response;
  } catch (error) {
    console.error(
      "[Spotify Auth Init Error]",
      error instanceof Error ? error.message : "Unknown configuration error"
    );
    return NextResponse.redirect(new URL("/login?error=config_error", request.url));
  }
}
