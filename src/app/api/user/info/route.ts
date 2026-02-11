import { NextRequest, NextResponse } from "next/server";
import {
  SECONDME_COOKIE_ACCESS_TOKEN,
  fetchSecondMeUserInfo,
} from "@/lib/secondme";

export async function GET(request: NextRequest) {
  const accessToken = request.cookies.get(SECONDME_COOKIE_ACCESS_TOKEN)?.value;

  if (!accessToken) {
    return NextResponse.json(
      { code: 401, message: "未登录，请先完成 SecondMe OAuth 登录" },
      { status: 401 },
    );
  }

  try {
    const result = await fetchSecondMeUserInfo(accessToken);
    return NextResponse.json(result.json, { status: result.status });
  } catch (error) {
    const message = error instanceof Error ? error.message : "用户信息请求失败";
    return NextResponse.json({ code: 500, message }, { status: 500 });
  }
}
