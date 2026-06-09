import { setAuthCookies } from "@insforge/sdk/ssr";
import { NextResponse } from "next/server";

import { createInsforgeServer } from "@/lib/insforge-server";

type OAuthCallbackBody = {
  code: string;
  codeVerifier: string;
};

function hasOAuthCallbackBody(body: unknown): body is OAuthCallbackBody {
  return (
    typeof body === "object" &&
    body !== null &&
    "code" in body &&
    "codeVerifier" in body &&
    typeof body.code === "string" &&
    typeof body.codeVerifier === "string" &&
    body.code.length > 0 &&
    body.codeVerifier.length > 0
  );
}

function parseOAuthCallbackBody(body: unknown): OAuthCallbackBody | null {
  if (!hasOAuthCallbackBody(body)) {
    return null;
  }

  return {
    code: body.code,
    codeVerifier: body.codeVerifier,
  };
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body = parseOAuthCallbackBody(await request.json());

    if (!body) {
      return NextResponse.json(
        { success: false, error: "Invalid OAuth callback" },
        { status: 400 },
      );
    }

    const insforge = await createInsforgeServer();
    const { data, error } = await insforge.auth.exchangeOAuthCode(
      body.code,
      body.codeVerifier,
    );

    if (error || !data?.accessToken) {
      console.error("[auth/oauth/callback]", error);
      return NextResponse.json(
        { success: false, error: "Could not complete sign in" },
        { status: error?.statusCode ?? 400 },
      );
    }

    const response = NextResponse.json({
      success: true,
      data: { userId: data.user.id },
    });
    setAuthCookies(response.cookies, {
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    });

    return response;
  } catch (error) {
    console.error("[auth/oauth/callback]", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 },
    );
  }
}
