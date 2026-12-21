import { NextRequest, NextResponse } from "next/server";
import { CurationService } from "@/lib/ai";
import {
  resolveToken,
  applyTokenCookies,
  unauthorizedResponse,
} from "@/lib/auth";
import type { CurationRequest } from "@/lib/types";

export async function POST(request: NextRequest) {
  const resolution = await resolveToken(request);

  if (!resolution) {
    return unauthorizedResponse();
  }

  try {
    const body: CurationRequest = await request.json();

    if (!body.prompt?.trim() || !body.tracks?.length) {
      return NextResponse.json(
        { error: "prompt and tracks are required", code: "VALIDATION_ERROR" },
        { status: 400 }
      );
    }

    const result = await CurationService.curate(body.prompt, body.tracks);
    const response = NextResponse.json(result);

    if (resolution.cookieUpdates) {
      applyTokenCookies(response, resolution.cookieUpdates);
    }

    return response;
  } catch (error) {
    console.error("[AI Curate]", error);
    return NextResponse.json(
      { error: "Failed to curate tracks" },
      { status: 500 }
    );
  }
}
