import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/mockDb";
import { createProductSchema } from "@/types";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const lowStockOnly = searchParams.get("lowStock") === "true";

  let prods = db.getProducts();

  if (category && category !== "ALL") {
    prods = prods.filter((p) => p.category === category);
  }

  if (lowStockOnly) {
    prods = prods.filter((p) => p.stockQuantity <= p.lowStockThreshold);
  }

  return NextResponse.json({ success: true, count: prods.length, data: prods });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = createProductSchema.parse(body);

    const created = db.createProduct(validated);
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.errors ? err.errors : err.message },
      { status: 400 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json(
      { success: false, error: "Missing required product id" },
      { status: 400 }
    );
  }

  const removed = db.deleteProduct(id);
  if (!removed) {
    return NextResponse.json(
      { success: false, error: "Product record not found" },
      { status: 404 }
    );
  }

  return NextResponse.json({ success: true, message: `Product ${id} deleted.` });
}
