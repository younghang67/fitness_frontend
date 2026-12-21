import { NextRequest, NextResponse } from "next/server";
import { ApiError, generateWeightLossPlan } from "@/lib/api/plans";
import { getSessionToken } from "@/lib/session";
import type { GeneratePlanPayload } from "@/types/plan";

export async function POST(request: NextRequest) {
  const token = await getSessionToken();
  if (!token) {
    return NextResponse.json({ message: "Unauthenticated." }, { status: 401 });
  }

  let body: GeneratePlanPayload;
  try {
    body = (await request.json()) as GeneratePlanPayload;
  } catch {
    return NextResponse.json({ message: "Invalid JSON request body." }, { status: 400 });
  }

  try {
    const result = await generateWeightLossPlan(body, token);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        {
          message: error.message,
          ...(error.errors ? { errors: error.errors } : {}),
        },
        { status: error.status }
      );
    }

    return NextResponse.json(
      { message: "An unexpected error occurred while generating your plan." },
      { status: 500 }
    );
  }
}
