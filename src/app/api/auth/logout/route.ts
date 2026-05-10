import { NextRequest, NextResponse } from "next/server";
import { COOKIE_NAMES } from "@/lib/config";

export async function GET(request: NextRequest) {
  const response = NextResponse.redirect(new URL("/login", request.url));

  response.cookies.delete(COOKIE_NAMES.ACCESS_TOKEN);
  response.cookies.delete(COOKIE_NAMES.REFRESH_TOKEN);

  return response;
}
