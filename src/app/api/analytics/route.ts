import { NextResponse } from "next/server";
import { db } from "@/lib/mockDb";

export async function GET() {
  const analytics = db.getAnalytics();
  return NextResponse.json({ success: true, data: analytics });
}
