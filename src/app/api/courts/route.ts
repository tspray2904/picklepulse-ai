import { NextResponse } from "next/server";
import { db } from "@/lib/mockDb";

export async function GET() {
  const courts = db.getCourts();
  return NextResponse.json({ success: true, data: courts });
}
