import { db } from "@/lib/mockDb";
import { searchKnowledgeBase } from "@/lib/ai/rag";

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, any>;
  isDestructive: boolean; // Flag determining if Human-in-the-Loop is mandatory
}

export const AI_TOOLS: ToolDefinition[] = [
  {
    name: "query_database",
    description: "Read-only query for court bookings, pro shop inventory, and revenue metrics.",
    parameters: {
      entity: { type: "string", enum: ["courts", "bookings", "products", "analytics"] },
      filter: { type: "string", optional: true },
    },
    isDestructive: false,
  },
  {
    name: "search_knowledge_base",
    description: "Semantic RAG search over club rules, weather policies, and paddle gear specifications.",
    parameters: {
      query: { type: "string" },
    },
    isDestructive: false,
  },
  {
    name: "create_support_ticket",
    description: "File a court maintenance issue or customer service ticket.",
    parameters: {
      title: { type: "string" },
      priority: { type: "string", enum: ["LOW", "MEDIUM", "HIGH", "URGENT"] },
      courtOrArea: { type: "string" },
    },
    isDestructive: false,
  },
  {
    name: "generate_report",
    description: "Compile executive summary metrics for court occupancy and revenue.",
    parameters: {
      timeframe: { type: "string", enum: ["today", "this_week", "this_month"] },
    },
    isDestructive: false,
  },
  {
    name: "restock_inventory",
    description: "Create purchase order to restock wholesale paddles or pickleballs (DESTRUCTIVE / FINANCIAL).",
    parameters: {
      sku: { type: "string" },
      quantity: { type: "number" },
      wholesaleCost: { type: "number" },
    },
    isDestructive: true, // Human-in-the-Loop required!
  },
  {
    name: "cancel_or_reschedule_court",
    description: "Cancel a court reservation and issue member credits/refund (DESTRUCTIVE).",
    parameters: {
      bookingId: { type: "string" },
      reason: { type: "string" },
      refundCredits: { type: "number" },
    },
    isDestructive: true, // Human-in-the-Loop required!
  },
  {
    name: "issue_member_credit",
    description: "Add monetary credits to a player wallet balance (DESTRUCTIVE / FINANCIAL).",
    parameters: {
      userId: { type: "string" },
      creditAmount: { type: "number" },
      reason: { type: "string" },
    },
    isDestructive: true, // Human-in-the-Loop required!
  },
];

// Tool Executor with Human-in-the-Loop Guardrail
export async function executeTool(
  toolName: string,
  parameters: any,
  humanApproved: boolean = false
): Promise<{ success: boolean; result?: any; requiresConfirmation?: boolean; confirmationDetails?: any }> {
  const tool = AI_TOOLS.find((t) => t.name === toolName);
  if (!tool) {
    return { success: false, result: `Không tìm thấy công cụ: ${toolName}` };
  }

  // ENFORCE CRUCIAL RULE: Destructive actions require human approval
  if (tool.isDestructive && !humanApproved) {
    return {
      success: false,
      requiresConfirmation: true,
      confirmationDetails: {
        toolName,
        parameters,
        warning: `⚠️ Thao tác nhạy cảm: Tác vụ này sẽ thay đổi dữ liệu hệ thống hoặc số dư tài chính. Cần người dùng phê duyệt thủ công.`,
      },
    };
  }

  // Safe execution of tools
  switch (toolName) {
    case "query_database": {
      if (parameters.entity === "courts") return { success: true, result: db.getCourts() };
      if (parameters.entity === "bookings") return { success: true, result: db.getBookings() };
      if (parameters.entity === "products") return { success: true, result: db.getProducts() };
      return { success: true, result: db.getAnalytics() };
    }
    case "search_knowledge_base": {
      const docs = searchKnowledgeBase(parameters.query || "");
      return { success: true, result: docs };
    }
    case "create_support_ticket": {
      return {
        success: true,
        result: {
          ticketId: `TCK-${Math.floor(1000 + Math.random() * 9000)}`,
          title: parameters.title,
          priority: parameters.priority,
          status: "OPEN",
          createdAt: new Date().toISOString(),
        },
      };
    }
    case "generate_report": {
      const a = db.getAnalytics();
      return {
        success: true,
        result: {
          title: `Báo cáo hiệu suất vận hành (${parameters.timeframe})`,
          totalRevenue: a.kpis.totalRevenueToday,
          occupancy: `${a.kpis.averageOccupancyPct}%`,
          activePlayers: a.kpis.activePlayersCount,
        },
      };
    }
    case "restock_inventory": {
      // Human approved mutation
      const prods = db.getProducts();
      const p = prods.find((prod) => prod.sku === parameters.sku);
      if (p) {
        p.stockQuantity += Number(parameters.quantity);
      }
      return {
        success: true,
        result: `Đã nhập bổ sung tồn kho cho SKU ${parameters.sku}: Thêm ${parameters.quantity} sản phẩm. Tổng giá vốn lô hàng: ${new Intl.NumberFormat("vi-VN").format(Number(parameters.wholesaleCost))}đ. Đã ghi nhật ký hệ thống.`,
      };
    }
    case "cancel_or_reschedule_court": {
      // Human approved mutation
      db.deleteBooking(parameters.bookingId);
      return {
        success: true,
        result: `Booking ${parameters.bookingId} cancelled. Refund of $${parameters.refundCredits} issued to player credits. Logged to audit_logs.`,
      };
    }
    case "issue_member_credit": {
      return {
        success: true,
        result: `Issued $${parameters.creditAmount} credits to ${parameters.userId}. Reason: "${parameters.reason}". Logged to audit_logs.`,
      };
    }
    default:
      return { success: false, result: "Unhandled tool" };
  }
}
