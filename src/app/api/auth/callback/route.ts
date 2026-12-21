import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { SpotifyService } from "@/lib/spotify";
import { COOKIE_NAMES } from "@/lib/config";

function statesMatch(received: string | null, expected: string | undefined): boolean {
  if (!received || !expected) return false;
  const a = Buffer.from(received);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const error = request.nextUrl.searchParams.get("error");
  const state = request.nextUrl.searchParams.get("state");
  const expectedState = request.cookies.get(COOKIE_NAMES.OAUTH_STATE)?.value;

  const redirectWithError = (errorCode: string) => {
    const res = NextResponse.redirect(
      new URL(`/login?error=${errorCode}`, request.url)
    );
    res.cookies.delete(COOKIE_NAMES.OAUTH_STATE);
    return res;
  };

  if (error) {
    return redirectWithError(
      error === "access_denied" ? "access_denied" : "oauth_error"
    );
  }

  if (!statesMatch(state, expectedState)) {
    return redirectWithError("state_mismatch");
  }

  if (!code) {
    return redirectWithError("oauth_error");
  }

  try {
    const tokenData = await SpotifyService.exchangeCode(code);

    const response = NextResponse.redirect(
      new URL("/dashboard", request.url)
    );

    response.cookies.delete(COOKIE_NAMES.OAUTH_STATE);

    response.cookies.set(
      COOKIE_NAMES.ACCESS_TOKEN,
      tokenData.access_token,
      SpotifyService.getCookieOptions(tokenData.expires_in)
    );

    if (tokenData.refresh_token) {
      response.cookies.set(
        COOKIE_NAMES.REFRESH_TOKEN,
        tokenData.refresh_token,
        SpotifyService.getCookieOptions(60 * 60 * 24 * 30)
      );
    }

    return response;
  } catch (err) {
    console.error(
      "[OAuth Callback]",
      err instanceof Error ? err.message : "Token exchange error"
    );
    return redirectWithError("token_failed");
  }
}
