import { NextResponse } from "next/server";
import {
  SECONDME_COOKIE_ACCESS_TOKEN,
  SECONDME_COOKIE_REFRESH_TOKEN,
} from "@/lib/secondme";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SECONDME_COOKIE_ACCESS_TOKEN, "", {
    httpOnly: true,
    path: "/",
    maxAge: 0,
  });
  response.cookies.set(SECONDME_COOKIE_REFRESH_TOKEN, "", {
    httpOnly: true,
    path: "/",
    maxAge: 0,
  });

  return response;
}
