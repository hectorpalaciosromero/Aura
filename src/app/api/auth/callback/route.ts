import { NextRequest, NextResponse } from "next/server";
import { SpotifyService } from "@/lib/spotify";
import { COOKIE_NAMES } from "@/lib/config";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const error = request.nextUrl.searchParams.get("error");

  if (error || !code) {
    return NextResponse.redirect(
      new URL("/login?error=access_denied", request.url)
    );
  }

  try {
    const tokenData = await SpotifyService.exchangeCode(code);

    const response = NextResponse.redirect(
      new URL("/dashboard", request.url)
    );

    response.cookies.set(
      COOKIE_NAMES.ACCESS_TOKEN,
      tokenData.access_token,
      SpotifyService.getCookieOptions(tokenData.expires_in)
    );

    response.cookies.set(
      COOKIE_NAMES.REFRESH_TOKEN,
      tokenData.refresh_token,
      SpotifyService.getCookieOptions(60 * 60 * 24 * 30)    );

    return response;
  } catch (err) {
    console.error("[OAuth Callback]", err);
    return NextResponse.redirect(
      new URL("/login?error=token_failed", request.url)
    );
  }
}
