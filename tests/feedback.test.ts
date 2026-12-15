import { describe, it, expect } from "vitest";
import {
  recordFeedback,
  getFeedbackMetrics,
  getNegativeFeedbackGaps,
} from "../src/lib/feedback/feedbackStore";

describe("Step 21: Continuous Improvement - User Feedback & RAG Gap Tests", () => {
  it("should record positive thumbs up feedback", () => {
    const feedback = recordFeedback({
      messageId: "m-test-1",
      prompt: "Can I demo a Joola paddle?",
      responsePreview: "Yes, $10 demo rental fee credited toward purchase within 14 days.",
      rating: "THUMBS_UP",
      userRole: "CUSTOMER",
    });

    expect(feedback.id).toBeDefined();
    expect(feedback.rating).toBe("THUMBS_UP");
  });

  it("should record negative thumbs down feedback with identified RAG gap category", () => {
    const feedback = recordFeedback({
      messageId: "m-test-2",
      prompt: "Are dogs allowed at outdoor Court 6?",
      responsePreview: "I could not find pet policies in the documentation.",
      rating: "THUMBS_DOWN",
      gapCategory: "RAG_GAP",
      userComments: "Please add facility pet & service animal policy to knowledge base.",
      userRole: "CUSTOMER",
    });

    expect(feedback.id).toBeDefined();
    expect(feedback.rating).toBe("THUMBS_DOWN");
    expect(feedback.gapCategory).toBe("RAG_GAP");
    expect(feedback.userComments).toContain("pet");

    const gaps = getNegativeFeedbackGaps();
    const found = gaps.find((g) => g.id === feedback.id);
    expect(found).toBeDefined();
  });

  it("should compute satisfaction rate and gap distribution accurately", () => {
    const metrics = getFeedbackMetrics();
    expect(metrics.totalRatings).toBeGreaterThan(0);
    expect(metrics.thumbsUpCount).toBeGreaterThan(0);
    expect(metrics.thumbsDownCount).toBeGreaterThan(0);
    expect(metrics.satisfactionRatePct).toBeGreaterThan(0);
    expect(metrics.satisfactionRatePct).toBeLessThanOrEqual(100);
    expect(metrics.gapsByCategory.RAG_GAP).toBeGreaterThanOrEqual(1);
  });
});
