import { NextRequest, NextResponse } from "next/server";
import { ApiError } from "@/lib/api/client";
import { autocompleteUsers } from "@/lib/api/users";
import { getSessionToken } from "@/lib/session";
import type { UserRole } from "@/types/api";

const VALID_ROLES: UserRole[] = ["admin", "member"];

export async function GET(request: NextRequest) {
  const token = await getSessionToken();
  if (!token) {
    return NextResponse.json({ message: "Unauthenticated." }, { status: 401 });
  }

  const searchParams = request.nextUrl.searchParams;
  const search = (searchParams.get("search") ?? searchParams.get("q") ?? "").trim();
  const rawRole = searchParams.get("role") ?? undefined;
  const role = VALID_ROLES.includes(rawRole as UserRole) ? (rawRole as UserRole) : undefined;
  const rawLimit = Number.parseInt(searchParams.get("limit") ?? "10", 10);
  const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(rawLimit, 1), 25) : 10;

  try {
    const data = await autocompleteUsers(token, {
      search: search || undefined,
      role,
      limit,
    });
    return NextResponse.json({ data });
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json({ message: error.message }, { status: error.status });
    }
    return NextResponse.json({ message: "Failed to load user suggestions." }, { status: 500 });
  }
}
