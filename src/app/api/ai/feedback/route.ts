import { NextRequest, NextResponse } from "next/server";
import {
  recordFeedback,
  getFeedbackMetrics,
  getRecentFeedback,
  getNegativeFeedbackGaps,
  FeedbackRating,
  GapCategory,
} from "@/lib/feedback/feedbackStore";

export async function GET() {
  const metrics = getFeedbackMetrics();
  const recent = getRecentFeedback(20);
  const negativeGaps = getNegativeFeedbackGaps();

  return NextResponse.json({
    success: true,
    data: {
      metrics,
      recent,
      negativeGaps,
    },
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      messageId,
      prompt,
      responsePreview,
      rating,
      gapCategory,
      userComments,
      userRole,
    } = body;

    if (!rating || (rating !== "THUMBS_UP" && rating !== "THUMBS_DOWN")) {
      return NextResponse.json(
        { success: false, error: "Invalid rating value (must be THUMBS_UP or THUMBS_DOWN)" },
        { status: 400 }
      );
    }

    const recorded = recordFeedback({
      messageId: messageId || `m-${Date.now()}`,
      prompt: prompt || "Unknown prompt",
      responsePreview: (responsePreview || "").slice(0, 200),
      rating: rating as FeedbackRating,
      gapCategory: gapCategory as GapCategory | undefined,
      userComments,
      userRole: userRole || "CUSTOMER",
    });

    return NextResponse.json({
      success: true,
      message: rating === "THUMBS_UP" ? "Positive feedback recorded!" : "Feedback logged to RAG gap queue for model iteration.",
      data: recorded,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
