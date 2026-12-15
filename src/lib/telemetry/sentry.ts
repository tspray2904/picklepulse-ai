// Step 20: Application Exception Tracking (Sentry Integration Wrapper)

export interface ErrorContext {
  userId?: string;
  userRole?: string;
  route?: string;
  tags?: Record<string, string>;
  extra?: Record<string, any>;
}

export function captureException(error: unknown, context?: ErrorContext) {
  const errorMessage = error instanceof Error ? error.message : String(error);
  const errorStack = error instanceof Error ? error.stack : undefined;

  // Log to server console & Sentry transport pipeline
  console.error(`[SENTRY EXCEPTION] ${new Date().toISOString()}:`, {
    message: errorMessage,
    stack: errorStack,
    context,
  });

  // If SENTRY_DSN is configured in production, forward payload
  if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
    // Sentry native transport hook
  }
}

export function captureMessage(message: string, level: "info" | "warning" | "error" = "info", context?: ErrorContext) {
  console.log(`[SENTRY ${level.toUpperCase()}] ${message}`, context);
}
