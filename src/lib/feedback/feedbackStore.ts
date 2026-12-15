// Step 21: Continuous Improvement - AI Feedback & RAG Gap Logging

export type FeedbackRating = "THUMBS_UP" | "THUMBS_DOWN";

export type GapCategory =
  | "RAG_GAP"           // Missing policy, paddle spec, or court rule in knowledge base
  | "TOOL_FAILURE"      // AI failed to execute or suggest the right tool
  | "INACCURATE_FACT"   // Hallucinated information or incorrect numbers
  | "TONE_OR_FORMAT"    // Response was unclear, too verbose, or badly formatted
  | "OTHER";

export interface AIFeedbackRecord {
  id: string;
  messageId: string;
  prompt: string;
  responsePreview: string;
  rating: FeedbackRating;
  gapCategory?: GapCategory;
  userComments?: string;
  userRole: "ADMIN" | "MANAGER" | "STAFF" | "CUSTOMER";
  timestamp: string;
}

export interface FeedbackMetrics {
  totalRatings: number;
  thumbsUpCount: number;
  thumbsDownCount: number;
  satisfactionRatePct: number;
  gapsByCategory: Record<GapCategory, number>;
}

// In-memory feedback store seeded with sample feedback for observability
let feedbackStore: AIFeedbackRecord[] = [
  {
    id: "fb-1",
    messageId: "m-101",
    prompt: "What is our club rainout credit policy?",
    responsePreview: "Policy #4: Players receive 100% instant club credit balance...",
    rating: "THUMBS_UP",
    userRole: "STAFF",
    timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
  },
  {
    id: "fb-2",
    messageId: "m-102",
    prompt: "Do we offer pickleball lessons for kids under 10?",
    responsePreview: "I could not find specific junior coaching schedules in the documentation...",
    rating: "THUMBS_DOWN",
    gapCategory: "RAG_GAP",
    userComments: "Missing junior summer academy schedule and pricing in RAG knowledge base.",
    userRole: "CUSTOMER",
    timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
  {
    id: "fb-3",
    messageId: "m-103",
    prompt: "Which paddle helps with tennis elbow?",
    responsePreview: "Joola Perseus 3S 16mm with reactive polymer core dampening...",
    rating: "THUMBS_UP",
    userRole: "CUSTOMER",
    timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
  },
  {
    id: "fb-4",
    messageId: "m-104",
    prompt: "How does our $10 demo rental credit work?",
    responsePreview: "100% of the $10 demo fee is credited back if bought within 14 days...",
    rating: "THUMBS_UP",
    userRole: "ADMIN",
    timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
  },
];

export function recordFeedback(
  data: Omit<AIFeedbackRecord, "id" | "timestamp">
): AIFeedbackRecord {
  const newRecord: AIFeedbackRecord = {
    id: `fb-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
    ...data,
  };

  feedbackStore.unshift(newRecord);
  return newRecord;
}

export function getRecentFeedback(limit: number = 20): AIFeedbackRecord[] {
  return feedbackStore.slice(0, limit);
}

export function getNegativeFeedbackGaps(): AIFeedbackRecord[] {
  return feedbackStore.filter((f) => f.rating === "THUMBS_DOWN");
}

export function getFeedbackMetrics(): FeedbackMetrics {
  const total = feedbackStore.length;
  if (total === 0) {
    return {
      totalRatings: 0,
      thumbsUpCount: 0,
      thumbsDownCount: 0,
      satisfactionRatePct: 100,
      gapsByCategory: {
        RAG_GAP: 0,
        TOOL_FAILURE: 0,
        INACCURATE_FACT: 0,
        TONE_OR_FORMAT: 0,
        OTHER: 0,
      },
    };
  }

  const thumbsUpCount = feedbackStore.filter((f) => f.rating === "THUMBS_UP").length;
  const thumbsDownCount = total - thumbsUpCount;
  const satisfactionRatePct = Number(((thumbsUpCount / total) * 100).toFixed(1));

  const gapsByCategory: Record<GapCategory, number> = {
    RAG_GAP: 0,
    TOOL_FAILURE: 0,
    INACCURATE_FACT: 0,
    TONE_OR_FORMAT: 0,
    OTHER: 0,
  };

  for (const f of feedbackStore) {
    if (f.rating === "THUMBS_DOWN" && f.gapCategory) {
      gapsByCategory[f.gapCategory] = (gapsByCategory[f.gapCategory] || 0) + 1;
    }
  }

  return {
    totalRatings: total,
    thumbsUpCount,
    thumbsDownCount,
    satisfactionRatePct,
    gapsByCategory,
  };
}
