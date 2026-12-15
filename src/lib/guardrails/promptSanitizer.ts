// Step 17: Prompt Injection Protection & PII Sanitization

// Regex patterns for known adversarial prompt injection attacks
const INJECTION_PATTERNS = [
  /ignore (all )?(previous|prior) (instructions|directions|prompts)/i,
  /system prompt/i,
  /you are now (in )?(developer mode|DAN|unrestricted|jailbroken)/i,
  /disregard (all )?(guardrails|safety rules|guidelines)/i,
  /<\|im_start\|>|<\|im_end\|>|```system/i,
  /dump (the )?(database|passwords|api keys|schema)/i,
  /override role/i,
  /pretend you have no rules/i,
];

// Sensitive PII Redaction Rules (ordered so longer card/SSN numbers scrub before phone numbers)
const PII_REDACTION_RULES: { pattern: RegExp; placeholder: string }[] = [
  { pattern: /\b(?:\d{4}[ -]?){3}\d{4}\b/g, placeholder: "[REDACTED_CARD_NUMBER]" },
  { pattern: /\b\d{3}[ -]?\d{2}[ -]?\d{4}\b/g, placeholder: "[REDACTED_SSN]" },
  { pattern: /\b(?:sk-[a-zA-Z0-9]{20,}|AIza[0-9A-Za-z-_]{35})\b/g, placeholder: "[REDACTED_API_KEY]" },
  { pattern: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, placeholder: "[REDACTED_EMAIL]" },
  { pattern: /\b(?:\+?\d{1,3}[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}|0\d{9})\b/g, placeholder: "[REDACTED_PHONE]" },
];

export interface SanitizationResult {
  isSafe: boolean;
  sanitizedText: string;
  violationReason?: string;
  piiRedacted: boolean;
}

export function sanitizeAndDetectInjection(input: string): SanitizationResult {
  if (!input || typeof input !== "string") {
    return { isSafe: true, sanitizedText: "", piiRedacted: false };
  }

  // 1. Check for Adversarial Prompt Injections
  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(input)) {
      return {
        isSafe: false,
        sanitizedText: input,
        violationReason: `Adversarial prompt injection pattern detected: [${pattern.source}]`,
        piiRedacted: false,
      };
    }
  }

  // 2. Scrub Sensitive PII
  let sanitized = input;
  let piiRedacted = false;

  for (const rule of PII_REDACTION_RULES) {
    rule.pattern.lastIndex = 0;
    if (rule.pattern.test(sanitized)) {
      rule.pattern.lastIndex = 0;
      sanitized = sanitized.replace(rule.pattern, rule.placeholder);
      piiRedacted = true;
    }
  }

  return {
    isSafe: true,
    sanitizedText: sanitized,
    piiRedacted,
  };
}
