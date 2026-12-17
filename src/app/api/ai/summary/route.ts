import { NextRequest, NextResponse } from "next/server";
import { TableSummary } from "@/lib/ai/structuredOutput";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { tableType, rowCount } = body;

    let summary: TableSummary;

    if (tableType === "BOOKINGS") {
      summary = {
        title: "Phân tích AI: Tình hình đặt sân trực tuyến",
        keyMetrics: [
          { label: "Tỷ lệ lấp đầy", value: "86.5%", status: "positive" },
          { label: "Công suất giờ vàng", value: "94.0%", status: "positive" },
          { label: "Nguy cơ thời tiết", value: "2 sân", status: "warning" },
        ],
        keyTakeaways: [
          "Nhu cầu đặt sân tập trung cao nhất khung Giờ vàng 17:00 – 21:00, các sân trong nhà đã kín lịch.",
          "Tỷ lệ khách thuê vợt dùng thử đạt 40% trong tổng lượt vào sân (tạo thêm +120.000đ doanh thu phụ kiện hôm nay).",
          "Sân 4 ngoài trời có nguy cơ mưa sau 18:30.",
        ],
        anomaliesDetected: [
          "Sân 6 (Ngoài trời - Tập luyện) mới đạt 50% công suất do chưa lắp hệ thống đèn chiếu sáng buổi tối.",
        ],
        recommendedActions: [
          "Chủ động liên hệ SĐT 0988776655 đề xuất chuyển lịch của Lê Hải Yến (Sân 4) sang Sân 1 trong nhà khi trời mưa.",
          "Mở khung giờ ưu đãi sáng sớm 07:00 cho ngày mai để điều tiết bớt lượng khách buổi tối.",
        ],
      };
    } else {
      summary = {
        title: "Phân tích AI: Tồn kho & Biên lợi nhuận Cửa hàng",
        keyMetrics: [
          { label: "Biên lợi nhuận TB", value: "39.4%", status: "positive" },
          { label: "SP sắp hết hàng", value: "2 mã SKU", status: "warning" },
          { label: "Vốn tồn kho", value: "96.125.000đ", status: "neutral" },
        ],
        keyTakeaways: [
          "Vợt Joola Perseus 3S và bóng Franklin X-40 là hai mặt hàng có tốc độ tiêu thụ nhanh nhất.",
          "Bóng Franklin X-40 (Hộp 3 quả) chỉ còn 3 hộp, dưới ngưỡng an toàn (10 hộp).",
          "Quấn cán vợt Tourna Mega Tac có biên lợi nhuận cao nhất đạt 48.5%.",
        ],
        anomaliesDetected: [
          "Thời gian giao hàng bổ sung bóng Franklin X-40 mất 3 ngày; cần đặt nhập sớm để tránh đứt hàng cuối tuần.",
        ],
        recommendedActions: [
          "Lập phiếu nhập bổ sung 20 hộp bóng Franklin X-40 (tổng giá vốn 2.200.000đ).",
          "Gợi ý gói ưu đãi mua vợt Joola tặng kèm quấn cán Tourna để tăng lợi nhuận ước tính +4.500.000đ/tuần.",
        ],
      };
    }

    return NextResponse.json({ success: true, data: summary });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
