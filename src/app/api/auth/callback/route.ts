import { NextRequest, NextResponse } from "next/server";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import {
  SECONDME_COOKIE_ACCESS_TOKEN,
  SECONDME_COOKIE_REFRESH_TOKEN,
  extractSecondMeUserId,
  exchangeCodeForToken,
  fetchSecondMeUserInfo,
  normalizeSecondMeUserInfoData,
} from "@/lib/secondme";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");

  if (!code) {
    return NextResponse.redirect(new URL("/?error=missing_code", request.url));
  }

  try {
    const token = await exchangeCodeForToken(code);
    const response = NextResponse.redirect(new URL("/?login=success", request.url));

    try {
      const userInfoResult = await fetchSecondMeUserInfo(token.accessToken);
      const userInfo = normalizeSecondMeUserInfoData(userInfoResult.json);

      if (isDatabaseConfigured() && userInfoResult.ok) {
        const secondmeUserId = extractSecondMeUserId(userInfo);
        const tokenExpiresAt = new Date(Date.now() + token.expiresIn * 1000);

        await prisma.user.upsert({
          where: { secondmeUserId },
          update: {
            name: typeof userInfo.name === "string" ? userInfo.name : null,
            email: typeof userInfo.email === "string" ? userInfo.email : null,
            avatarUrl: typeof userInfo.avatarUrl === "string" ? userInfo.avatarUrl : null,
            route: typeof userInfo.route === "string" ? userInfo.route : null,
            accessToken: token.accessToken,
            refreshToken: token.refreshToken,
            tokenExpiresAt,
          },
          create: {
            secondmeUserId,
            name: typeof userInfo.name === "string" ? userInfo.name : null,
            email: typeof userInfo.email === "string" ? userInfo.email : null,
            avatarUrl: typeof userInfo.avatarUrl === "string" ? userInfo.avatarUrl : null,
            route: typeof userInfo.route === "string" ? userInfo.route : null,
            accessToken: token.accessToken,
            refreshToken: token.refreshToken,
            tokenExpiresAt,
          },
        });
      }
    } catch {
      // Ignore persistence failures so OAuth login can still complete.
    }

    response.cookies.set(SECONDME_COOKIE_ACCESS_TOKEN, token.accessToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: token.expiresIn,
    });

    if (token.refreshToken) {
      response.cookies.set(SECONDME_COOKIE_REFRESH_TOKEN, token.refreshToken, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 30 * 24 * 60 * 60,
      });
    }

    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "oauth_callback_failed";
    return NextResponse.redirect(
      new URL(`/?error=${encodeURIComponent(message)}`, request.url),
    );
  }
}
