import { describe, it, expect } from "vitest";
import {
  calculateCost,
  recordAITrace,
  getRecentTraces,
  getTelemetryMetrics,
} from "../src/lib/telemetry/aiTelemetry";
import { captureException, captureMessage } from "../src/lib/telemetry/sentry";

describe("Step 20: AI Telemetry & Observability Verification", () => {
  it("should accurately calculate LLM token costs", () => {
    // 1000 prompt tokens, 500 completion tokens
    const cost = calculateCost(1000, 500);
    expect(cost).toBeGreaterThan(0);
    expect(cost).toBeCloseTo(0.000225, 5);
  });

  it("should record an AI execution trace and append to recent traces", () => {
    const trace = recordAITrace({
      userId: "usr-tester-01",
      userRole: "ADMIN",
      queryPreview: "Find court occupancy on Friday night",
      model: "gemini-2.5-flash",
      promptTokens: 300,
      completionTokens: 120,
      latencyMs: 650,
      ttftMs: 220,
      toolInvoked: "query_database",
      status: "SUCCESS",
    });

    expect(trace.traceId).toBeDefined();
    expect(trace.totalTokens).toBe(420);
    expect(trace.costUsd).toBeGreaterThan(0);

    const recent = getRecentTraces(5);
    expect(recent[0].traceId).toBe(trace.traceId);
  });

  it("should calculate aggregate telemetry metrics (TTFT, latency, cost by role)", () => {
    const metrics = getTelemetryMetrics();
    expect(metrics.totalTraces).toBeGreaterThanOrEqual(5);
    expect(metrics.totalTokens).toBeGreaterThan(0);
    expect(metrics.avgTtftMs).toBeGreaterThan(0);
    expect(metrics.avgLatencyMs).toBeGreaterThan(0);
    expect(metrics.costByRole).toBeDefined();
    expect(metrics.costByRole.ADMIN).toBeGreaterThanOrEqual(0);
  });

  it("should safely capture exceptions without crashing the process", () => {
    expect(() => {
      captureException(new Error("Test synthetic Sentry error"), {
        userId: "usr-admin-01",
        route: "/api/ai/chat",
      });
    }).not.toThrow();

    expect(() => {
      captureMessage("Test Sentry info message", "info");
    }).not.toThrow();
  });
});
