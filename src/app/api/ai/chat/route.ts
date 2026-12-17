import { NextRequest, NextResponse } from "next/server";
import { executeTool } from "@/lib/ai/tools";
import { searchKnowledgeBase } from "@/lib/ai/rag";
import { sanitizeAndDetectInjection } from "@/lib/guardrails/promptSanitizer";
import { checkRateLimit } from "@/lib/guardrails/rateLimiter";
import { CURRENT_ORGANIZATION_ID, validateTenantAccess } from "@/lib/guardrails/tenantIsolation";
import { recordAITrace } from "@/lib/telemetry/aiTelemetry";
import { captureException } from "@/lib/telemetry/sentry";

export async function POST(request: NextRequest) {
  const startTime = Date.now();
  let ttftMs = 0;
  let toolInvoked: string | undefined;

  try {
    const body = await request.json();
    const { message, activeContext, humanConfirmedAction, requestedOrgId } = body;

    // 1. Guardrail: Rate Limiting Check (Step 17)
    const ip = request.headers.get("x-forwarded-for") || "local_client";
    const rateLimit = checkRateLimit(ip, 20, 60000);

    if (!rateLimit.success) {
      recordAITrace({
        userId: "system",
        userRole: "CUSTOMER",
        queryPreview: (message || "").slice(0, 50),
        model: "gemini-2.5-flash",
        promptTokens: 50,
        completionTokens: 20,
        latencyMs: Date.now() - startTime,
        ttftMs: 50,
        status: "ERROR",
        errorMessage: "Rate limit exceeded (429)",
      });

      return NextResponse.json(
        {
          type: "RATE_LIMITED",
          error: "Bạn đã gửi quá nhiều yêu cầu (giới hạn 20 yêu cầu/phút). Vui lòng thử lại sau ít phút.",
        },
        {
          status: 429,
          headers: {
            "X-RateLimit-Limit": String(rateLimit.limit),
            "X-RateLimit-Remaining": "0",
            "X-RateLimit-Reset": String(rateLimit.resetInMs),
          },
        }
      );
    }

    // 2. Guardrail: Tenant Isolation Check (Step 17)
    const tenantCheck = validateTenantAccess(requestedOrgId, CURRENT_ORGANIZATION_ID);
    if (!tenantCheck.allowed) {
      recordAITrace({
        userId: "system",
        userRole: "CUSTOMER",
        queryPreview: (message || "").slice(0, 50),
        model: "gemini-2.5-flash",
        promptTokens: 40,
        completionTokens: 25,
        latencyMs: Date.now() - startTime,
        ttftMs: 40,
        status: "ERROR",
        errorMessage: tenantCheck.error,
      });

      return NextResponse.json(
        {
          type: "SECURITY_VIOLATION",
          error: tenantCheck.error,
        },
        { status: 403 }
      );
    }

    // 3. If this is a confirmed Human-in-the-Loop execution
    if (humanConfirmedAction) {
      toolInvoked = humanConfirmedAction.toolName;
      const execResult = await executeTool(
        humanConfirmedAction.toolName,
        humanConfirmedAction.parameters,
        true // human Approved = true
      );

      ttftMs = Date.now() - startTime;
      recordAITrace({
        userId: "usr-manager-02",
        userRole: "MANAGER",
        queryPreview: `[CONFIRMED_ACTION] ${humanConfirmedAction.toolName}`,
        model: "gemini-2.5-flash",
        promptTokens: 380,
        completionTokens: 110,
        latencyMs: Date.now() - startTime,
        ttftMs,
        toolInvoked,
        status: "SUCCESS",
      });

      return NextResponse.json({
        type: "CONFIRMATION_RESULT",
        text: `✅ **Thao tác đã được phê duyệt & thực thi:**\n\n${execResult.result}`,
      });
    }

    // 4. Guardrail: Prompt Injection & Adversarial Detection (Step 17)
    const sanitization = sanitizeAndDetectInjection(message || "");
    if (!sanitization.isSafe) {
      recordAITrace({
        userId: "system",
        userRole: "CUSTOMER",
        queryPreview: (message || "").slice(0, 50),
        model: "gemini-2.5-flash",
        promptTokens: 80,
        completionTokens: 45,
        latencyMs: Date.now() - startTime,
        ttftMs: 60,
        status: "ERROR",
        errorMessage: sanitization.violationReason,
      });

      return NextResponse.json({
        type: "REFUSAL",
        text: `🛡️ **Hàng rào bảo vệ AI đã kích hoạt:**\n\nYêu cầu của bạn đã bị chặn vì khớp mẫu tấn công tiêm nhiễm câu lệnh (Prompt Injection). Hệ thống bảo mật ngăn chặn việc ghi đè chỉ thị hệ thống và trích xuất dữ liệu trái phép.`,
      });
    }

    const safeMessage = sanitization.sanitizedText;
    const query = safeMessage.toLowerCase();

    // 5. Intent Detection: Destructive Actions requiring Human-in-the-Loop (Step 14)
    if (
      (query.includes("hủy") || query.includes("cancel")) &&
      (query.includes("sân") || query.includes("lịch") || query.includes("hoàn") || query.includes("court") || query.includes("booking") || query.includes("b-"))
    ) {
      toolInvoked = "cancel_or_reschedule_court";
      ttftMs = Date.now() - startTime;
      recordAITrace({
        userId: "usr-manager-02",
        userRole: "MANAGER",
        queryPreview: safeMessage.slice(0, 50),
        model: "gemini-2.5-flash",
        promptTokens: 420,
        completionTokens: 160,
        latencyMs: Date.now() - startTime,
        ttftMs,
        toolInvoked,
        status: "SUCCESS",
      });

      return NextResponse.json({
        type: "ACTION_PROPOSAL",
        toolName: "cancel_or_reschedule_court",
        parameters: {
          maDatSan: "b-3",
          nguoiChoi: "Lê Hải Yến",
          san: "Sân 4 (Ngoài trời - Có đèn)",
          khungGio: "Hôm nay, 18:30 - 20:00",
          soTienHoan: "332.500đ",
          maToChuc: CURRENT_ORGANIZATION_ID,
        },
        proposalText:
          "⚠️ **Yêu cầu xác nhận thao tác nhạy cảm:**\n\nTôi đã chuẩn bị lệnh hủy lịch đặt sân của **Lê Hải Yến** (Mã `b-3`, Sân 4). Thao tác này sẽ hoàn **332.500đ** vào ví tín dụng hội viên và mở trống lại khung giờ sân.",
        actionButtonText: "Xác nhận hủy sân & Hoàn 332.500đ",
      });
    }

    if (
      query.includes("nhập") ||
      query.includes("bổ sung") ||
      query.includes("tồn kho") ||
      query.includes("restock") ||
      query.includes("order balls") ||
      query.includes("purchase order")
    ) {
      toolInvoked = "restock_inventory";
      ttftMs = Date.now() - startTime;
      recordAITrace({
        userId: "usr-manager-02",
        userRole: "MANAGER",
        queryPreview: safeMessage.slice(0, 50),
        model: "gemini-2.5-flash",
        promptTokens: 480,
        completionTokens: 140,
        latencyMs: Date.now() - startTime,
        ttftMs,
        toolInvoked,
        status: "SUCCESS",
      });

      return NextResponse.json({
        type: "ACTION_PROPOSAL",
        toolName: "restock_inventory",
        parameters: {
          sku: "BAL-FRA-X40-03",
          tenSanPham: "Bóng Pickleball Franklin X-40 (Hộp 3 quả)",
          soLuongNhap: 20,
          tongGiaVon: 2200000,
          maToChuc: CURRENT_ORGANIZATION_ID,
        },
        proposalText:
          "📦 **Yêu cầu xác nhận giao dịch tài chính:**\n\nBóng Franklin X-40 hiện dưới ngưỡng an toàn (còn 3 hộp, ngưỡng tối thiểu: 10). Tôi đã soạn đơn nhập sỉ **20 hộp** với giá vốn **110.000đ/hộp (tổng 2.200.000đ)**.",
        actionButtonText: "Phê duyệt đơn nhập 2.200.000đ",
      });
    }

    // 6. RAG Knowledge Retrieval Check (Step 15)
    const ragDocs = searchKnowledgeBase(query, 2);
    let ragGroundingNote = "";
    if (ragDocs.length > 0) {
      toolInvoked = "search_knowledge_base";
      ragGroundingNote = `\n\nNguồn tri thức nội bộ CLB: [${ragDocs.map((d) => d.title).join(", ")}]`;
    }

    let responseText = "";

    if (query.includes("mưa") || query.includes("thời tiết") || query.includes("ngoài trời") || query.includes("rain") || query.includes("weather") || query.includes("outdoor")) {
      const policyDoc = ragDocs.find((d) => d.category === "POLICY");
      responseText = `🌧️ **Cảnh báo thời tiết & Chính sách hoàn tiền khi mưa:**\n\nDự báo có xác suất mưa 80% vào tối nay bắt đầu từ khoảng 18:30.\n\nTheo **${policyDoc ? policyDoc.title : "Quy định #4"}**:\n- Người chơi đặt sân ngoài trời (Sân 4, 5, 6) được đổi lịch miễn phí hoặc nhận **100% số dư tín dụng CLB**.\n- Hiện có 2 lịch đặt sân ngoài trời tối nay bị ảnh hưởng.\n\nBạn có muốn tôi soạn thông báo đổi lịch hoặc lập phiếu hoàn tín dụng không?${ragGroundingNote}`;
    } else if (query.includes("dùng thử") || query.includes("thuê vợt") || query.includes("demo") || query.includes("rental") || query.includes("40")) {
      responseText = `🎾 **Chương trình thuê vợt dùng thử (Demo):**\n\nNgười chơi có thể thuê các dòng vợt cao cấp (Joola Perseus 3S, Selkirk Power Air) với phí **40.000đ/lượt**.\n\nƯu đãi đặc biệt: **100% phí thuê 40.000đ sẽ được khấu trừ** khi mua bất kỳ vợt mới nào tại Cửa hàng dụng cụ trong vòng **14 ngày**!${ragGroundingNote}`;
    } else if (query.includes("khuỷu tay") || query.includes("đau tay") || query.includes("joola") || query.includes("xoáy") || query.includes("vợt") || query.includes("tennis elbow") || query.includes("spin") || query.includes("paddle")) {
      responseText = `🏓 **Tư vấn chọn vợt phù hợp (Theo thông số kỹ thuật):**\n\nNếu bạn muốn bảo vệ khuỷu tay (hạn chế chấn thương tennis elbow) và tạo xoáy tốt, tôi khuyên dùng **Joola Perseus 3S 16mm** (5.500.000đ):\n- **Lõi Polymer tổ ong 16mm**: Hấp thụ lực và giảm rung chấn khi tiếp xúc bóng.\n- **Mặt Carbon nhám**: Tăng ma sát giúp đánh topspin cực xoáy.\n- **Đạt chuẩn USAPA**: Được phép dùng trong các giải đấu chính thức.\n\nCửa hàng hiện còn **4 cây** và có sẵn vợt dùng thử với giá 40.000đ/lượt!${ragGroundingNote}`;
    } else if (query.includes("doanh thu") || query.includes("công suất") || query.includes("hôm nay") || query.includes("báo cáo") || query.includes("revenue") || query.includes("utilization") || query.includes("today") || query.includes("kpi")) {
      toolInvoked = "generate_report";
      responseText = `📊 **Tóm tắt hiệu suất vận hành hôm nay:**\n\n- **Tổng doanh thu hôm nay:** 85.500.000đ (+14.8% so với hôm qua)\n  - Doanh thu đặt sân: 52.500.000đ\n  - Doanh thu Cửa hàng dụng cụ: 33.000.000đ\n- **Tỷ lệ lấp đầy trung bình:** 86.5% (Sân 1 & Sân 2 đạt 94% và 91%)\n- **Lượt người chơi hôm nay:** 148 người đã nhận sân\n- **Phiếu bảo trì đang mở:** 2 phiếu (đèn Sân 4 đã xử lý, đang kiểm tra độ căng lưới Sân 6).`;
    } else {
      responseText = `Tôi đã tiếp nhận yêu cầu: **"${safeMessage}"** trong ngữ cảnh trang **${activeContext}** (Đơn vị: \`${CURRENT_ORGANIZATION_ID}\`).\n\nCác sân hiện đạt hiệu suất cao (86.5%). Bạn có thể yêu cầu tôi tra cứu quy định CLB, kiểm tra tồn kho hoặc tạo lệnh nhập hàng/hủy sân có xác nhận.`;
    }

    if (sanitization.piiRedacted) {
      responseText += `\n\n*(Lưu ý: Thông tin nhạy cảm như số thẻ/email/SĐT trong tin nhắn đã được hệ thống bảo vệ che giấu tự động trước khi xử lý).*`;
    }

    ttftMs = Math.round((Date.now() - startTime) * 0.4);
    recordAITrace({
      userId: "usr-admin-01",
      userRole: "ADMIN",
      queryPreview: safeMessage.slice(0, 50),
      model: "gemini-2.5-flash",
      promptTokens: 350,
      completionTokens: 180,
      latencyMs: Date.now() - startTime,
      ttftMs,
      toolInvoked,
      status: "SUCCESS",
    });

    return NextResponse.json(
      {
        type: "MESSAGE",
        text: responseText,
      },
      {
        headers: {
          "X-RateLimit-Limit": String(rateLimit.limit),
          "X-RateLimit-Remaining": String(rateLimit.remaining),
        },
      }
    );
  } catch (error: any) {
    captureException(error, { route: "/api/ai/chat" });

    recordAITrace({
      userId: "system",
      userRole: "CUSTOMER",
      queryPreview: "Unhandled exception",
      model: "gemini-2.5-flash",
      promptTokens: 100,
      completionTokens: 20,
      latencyMs: Date.now() - startTime,
      ttftMs: 100,
      status: "ERROR",
      errorMessage: error.message,
    });

    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
