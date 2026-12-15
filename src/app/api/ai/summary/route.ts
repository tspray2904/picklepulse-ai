import { NextRequest, NextResponse } from "next/server";
import { TableSummary } from "@/lib/ai/structuredOutput";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { tableType, rowCount } = body;

    let summary: TableSummary;

    if (tableType === "BOOKINGS") {
      summary = {
        title: "AI Analysis: Live Court Reservations",
        keyMetrics: [
          { label: "Active Occupancy", value: "86.5%", status: "positive" },
          { label: "Prime Slot Utilization", value: "94.0%", status: "positive" },
          { label: "Weather Risk Slots", value: "2 Courts", status: "warning" },
        ],
        keyTakeaways: [
          "Peak demand is concentrated between 5:00 PM and 8:30 PM with zero open indoor slots.",
          "Demo paddle rental attach rate is 40% among checked-in players (generating +$30 rental fees today).",
          "Outdoor Court 4 has an impending weather window after 6:30 PM.",
        ],
        anomaliesDetected: [
          "Court 6 (Outdoor Practice) has 50% utilization due to lack of lighting after dusk.",
        ],
        recommendedActions: [
          "Proactively offer indoor Court 1 migration to Elena Rostova (Court 4).",
          "Open 7:00 AM early-bird discount slot for tomorrow to capture overflow morning players.",
        ],
      };
    } else {
      summary = {
        title: "AI Analysis: Pro Shop Inventory & Margins",
        keyMetrics: [
          { label: "Average Gross Margin", value: "39.4%", status: "positive" },
          { label: "Low Stock Items", value: "2 SKUs", status: "warning" },
          { label: "Capital Tied in Stock", value: "$3,845.00", status: "neutral" },
        ],
        keyTakeaways: [
          "Joola Perseus 3S and Franklin X-40 balls have high inventory turnover velocity.",
          "Franklin X-40 Pickleballs (3-pack) are down to 3 units (dangerously close to stockout).",
          "Tourna Mega Tac overgrips have the highest margin (48.5%).",
        ],
        anomaliesDetected: [
          "Franklin X-40 restock lead time is currently 3 days; ordering now avoids weekend stockout.",
        ],
        recommendedActions: [
          "Trigger wholesale restock of 20 packs of Franklin X-40 ($110 wholesale cost).",
          "Bundle Tourna overgrip with every Joola paddle sale for an estimated +$180 weekly profit.",
        ],
      };
    }

    return NextResponse.json({ success: true, data: summary });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
