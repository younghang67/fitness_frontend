import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME } from "@/lib/session";

export function GET(request: NextRequest) {
  const rawReason = request.nextUrl.searchParams.get("reason");
  const reason = rawReason === "deactivated" ? "deactivated" : "expired";

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("reason", reason);

  const response = NextResponse.redirect(loginUrl);
  response.cookies.delete(SESSION_COOKIE_NAME);
  return response;
}
