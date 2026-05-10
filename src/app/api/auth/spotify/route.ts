import { NextResponse } from "next/server";
import { SpotifyService } from "@/lib/spotify";
import { SPOTIFY_SCOPES } from "@/lib/config";

export async function GET() {
  try {
    const url = SpotifyService.getAuthorizationUrl(SPOTIFY_SCOPES);
    return NextResponse.redirect(url);
  } catch (error) {
    console.error("[Spotify Auth Init Error]", error);
    return new NextResponse(
      JSON.stringify({ 
        error: "Internal Server Error", 
        message: error instanceof Error ? error.message : "Unknown error" 
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
