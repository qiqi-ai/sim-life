import { NextResponse } from "next/server";
import { buildOAuthAuthorizeUrl } from "@/lib/secondme";

export async function GET() {
  try {
    const authorizeUrl = buildOAuthAuthorizeUrl();
    return NextResponse.redirect(authorizeUrl);
  } catch (error) {
    const message = error instanceof Error ? error.message : "未知错误";
    return NextResponse.json({ message }, { status: 500 });
  }
}
