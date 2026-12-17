import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, brand, category } = body;

    // AI suggestions generator for product specifications and marketing copy
    const suggestions = {
      description: `Thiết kế dành cho người chơi Pickleball yêu thích cảm giác bóng tinh tế kết hợp lực đánh mạnh mẽ. Mẫu ${name || "Vợt Pro"} thương hiệu ${brand || "Cao cấp"} sử dụng lớp phủ sợi carbon nhám tăng độ bám bóng và khả năng tạo xoáy vượt trội. Đạt chuẩn thi đấu USAPA.`,
      suggestedRetailPrice: 4800000,
      suggestedCostPrice: 2900000,
      specs: {
        weight: "7.9 - 8.2 oz",
        coreThickness: "Lõi Polymer 16 mm",
        gripCircumference: '4.25"',
        surface: "Sợi Carbon thô Toray T700",
      },
    };

    return NextResponse.json({ success: true, data: suggestions });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
