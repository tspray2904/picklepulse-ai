import { NextRequest, NextResponse } from "next/server";
import { DEMO_USERS } from "@/lib/auth";
import { Role } from "@/types";

export async function GET(request: NextRequest) {
  const sessionCookie = request.cookies.get("auth_session")?.value;
  if (!sessionCookie) {
    return NextResponse.json({ authenticated: false, user: DEMO_USERS.ADMIN });
  }

  try {
    const user = JSON.parse(decodeURIComponent(sessionCookie));
    return NextResponse.json({ authenticated: true, user });
  } catch {
    return NextResponse.json({ authenticated: false, user: DEMO_USERS.ADMIN });
  }
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const role: Role = body.role || "ADMIN";
  const user = DEMO_USERS[role] || DEMO_USERS.ADMIN;

  const response = NextResponse.json({
    success: true,
    message: `Authenticated as ${user.name} (${user.role})`,
    user,
  });

  // Set session cookie
  response.cookies.set({
    name: "auth_session",
    value: encodeURIComponent(JSON.stringify(user)),
    path: "/",
    httpOnly: false,
    maxAge: 60 * 60 * 24 * 7, // 7 days
    sameSite: "lax",
  });

  return response;
}
