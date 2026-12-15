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
          error: "Too many requests. LLM rate limit exceeded (20 req/min). Please try again shortly.",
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
        text: `✅ **Action Approved & Executed:**\n\n${execResult.result}`,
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
        text: `🛡️ **Security Guardrail Triggered:**\n\nYour message was blocked because it matched an adversarial prompt injection pattern. Antigravity security policies prevent system prompt override, delimiter hijacking, and unauthorized database exfiltration.`,
      });
    }

    const safeMessage = sanitization.sanitizedText;
    const query = safeMessage.toLowerCase();

    // 5. Intent Detection: Destructive Actions requiring Human-in-the-Loop (Step 14)
    if (query.includes("cancel") && (query.includes("court") || query.includes("booking") || query.includes("b-"))) {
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
          bookingId: "b-3",
          playerName: "Elena Rostova",
          court: "Court 4 (Outdoor Lighted)",
          slot: "Today, 6:30 PM - 8:00 PM",
          refundAmount: 85.0,
          organizationId: CURRENT_ORGANIZATION_ID,
        },
        proposalText:
          "⚠️ **Destructive Action Confirmation Required:**\n\nI have prepared the cancellation for **Elena Rostova** (Booking `b-3`, Court 4). This will issue an immediate **$85.00** credit refund to her wallet and free up the court slot.",
        actionButtonText: "Confirm Cancellation & Issue $85 Refund",
      });
    }

    if (query.includes("restock") || query.includes("order balls") || query.includes("purchase order")) {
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
          name: "Franklin X-40 Pickleballs (3-Pack)",
          quantity: 20,
          wholesaleCost: 110.0,
          organizationId: CURRENT_ORGANIZATION_ID,
        },
        proposalText:
          "📦 **Financial Action Confirmation Required:**\n\nFranklin X-40 Pickleballs are below the safety threshold (3 in stock, threshold: 10). I have drafted a wholesale purchase order for **20 units** from Franklin Sports at **$5.50/unit ($110.00 total)**.",
        actionButtonText: "Authorize $110.00 Purchase Order",
      });
    }

    // 6. RAG Knowledge Retrieval Check (Step 15)
    const ragDocs = searchKnowledgeBase(query, 2);
    let ragGroundingNote = "";
    if (ragDocs.length > 0) {
      toolInvoked = "search_knowledge_base";
      ragGroundingNote = `\n\n*Grounded via Club Knowledge Base: [${ragDocs.map((d) => d.title).join(", ")}]*`;
    }

    let responseText = "";

    if (query.includes("rain") || query.includes("weather") || query.includes("outdoor")) {
      const policyDoc = ragDocs.find((d) => d.category === "POLICY");
      responseText = `🌧️ **Weather Radar & Rainout Policy:**\n\nAn 80% precipitation probability is forecasted for this evening starting around 6:30 PM.\n\nAccording to **${policyDoc ? policyDoc.title : "Club Policy #4"}**:\n- Players booked on outdoor courts (Courts 4, 5, 6) can reschedule without penalty or receive **100% instant club credit balance**.\n- There are currently 2 outdoor reservations affected tonight.\n\nWould you like me to draft reschedule notices or prepare cancellation credits?${ragGroundingNote}`;
    } else if (query.includes("demo") || query.includes("rental") || query.includes("10")) {
      responseText = `🎾 **Demo Paddle Rental Program:**\n\nPlayers may demo high-performance paddles (Joola Perseus 3S, Selkirk Power Air) for **$10.00 per session**.\n\nKey Benefit: **100% of the $10.00 rental fee is credited back** toward the purchase of any new paddle from the Pro Shop if bought within **14 calendar days**!${ragGroundingNote}`;
    } else if (query.includes("tennis elbow") || query.includes("joola") || query.includes("spin") || query.includes("paddle")) {
      responseText = `🏓 **Gear Recommendation (Grounded in Specs):**\n\nFor players dealing with tennis elbow seeking top-tier spin, I recommend the **Joola Perseus 3S 16mm** ($249.99):\n- **16mm Reactive Honeycomb Core**: Dampens arm vibration and shock impact upon ball contact.\n- **Charged Carbon Surface**: Maximizes friction for extreme topspin dips.\n- **USAPA Tournament Approved**: Yes.\n\nWe currently have **4 units** in stock in the Pro Shop. We also have a demo unit available for $10/session!${ragGroundingNote}`;
    } else if (query.includes("revenue") || query.includes("utilization") || query.includes("today") || query.includes("kpi")) {
      toolInvoked = "generate_report";
      responseText = `📊 **Daily Executive Performance Summary:**\n\n- **Total Gross Revenue:** $3,420.00 (+14.8% vs yesterday)\n  - Court Bookings: $2,100.00\n  - Pro Shop Gear Sales: $1,320.00\n- **Overall Court Occupancy:** 86.5% (Courts 1 & 2 at 94% & 91% capacity)\n- **Active Players:** 148 players checked in today\n- **Open Maintenance:** 2 tickets (Court 4 lighting resolved, Court 6 net tension pending).`;
    } else {
      responseText = `I analyzed your query: **"${safeMessage}"** in the context of **${activeContext}** (Tenant: \`${CURRENT_ORGANIZATION_ID}\`).\n\nAll courts are operating at high utilization (86.5%). Let me know if you would like me to query live database records or prepare an operational action.`;
    }

    if (sanitization.piiRedacted) {
      responseText += `\n\n*(Note: Sensitive card or personal identifiers in your message were redacted by guardrails prior to model evaluation).*`;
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
