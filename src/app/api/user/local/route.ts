import { NextRequest, NextResponse } from "next/server";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { SECONDME_COOKIE_ACCESS_TOKEN } from "@/lib/secondme";

export async function GET(request: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { code: 400, message: "未配置 DATABASE_URL，无法读取本地用户数据" },
      { status: 400 },
    );
  }

  const accessToken = request.cookies.get(SECONDME_COOKIE_ACCESS_TOKEN)?.value;
  if (!accessToken) {
    return NextResponse.json({ code: 401, message: "未登录" }, { status: 401 });
  }

  const user = await prisma.user.findFirst({
    where: { accessToken },
    select: {
      id: true,
      secondmeUserId: true,
      name: true,
      email: true,
      avatarUrl: true,
      route: true,
      tokenExpiresAt: true,
      updatedAt: true,
    },
  });

  if (!user) {
    return NextResponse.json({ code: 404, message: "数据库中不存在当前用户记录" }, { status: 404 });
  }

  return NextResponse.json({ code: 0, data: user });
}
