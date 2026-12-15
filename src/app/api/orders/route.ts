import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/mockDb";
import { createOrderSchema } from "@/types";

export async function GET() {
  const orders = db.getOrders();
  return NextResponse.json({
    success: true,
    count: orders.length,
    data: orders,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = createOrderSchema.parse(body);

    const result = db.createShopOrder(validated);
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 409 }
      );
    }

    return NextResponse.json({ success: true, data: result.order }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.errors ? err.errors : err.message },
      { status: 400 }
    );
  }
}
