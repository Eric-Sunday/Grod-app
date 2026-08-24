/**
 * app/api/chat/route.ts
 * POST /api/chat
 *
 * Request:  { messages: ChatMessage[], pregnancyContext?: PregnancyContext, medicationContext?: MedicationRecord[] }
 * Response: { message: ChatMessage, metadata?: ResponseMetadata } | { error: string }
 *
 * Pipeline:
 *   Input validation
 *   -> Health safety classifier (deterministic, rule-based)
 *   -> Risk-level router
 *      HIGH  -> Emergency response (bypasses AI generation immediately)
 *      MED   -> Cautious AI call with medium-risk system instruction
 *      LOW   -> Normal AI call with intent/pregnancy/medication-specific system instruction
 *   -> Response safety check
 *   -> Return to client
 */

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import type { ChatMessage, ResponseMetadata, PregnancyContext, MedicationRecord } from "@/types";
import { sendToGemini, GrodAIError, EMERGENCY_RESPONSE } from "@/lib/ai";
import {
  validateMessages,
  sanitizeUserInput,
  healthSafetyClassifier,
  isResponseSafe,
  SAFE_FALLBACK_RESPONSE,
} from "@/lib/safety";

export const maxDuration = 30;

export async function POST(request: NextRequest) {
  // ── 1. Parse body ────────────────────────────────────────────────────────
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { messages, pregnancyContext, medicationContext } = body as {
    messages: unknown;
    pregnancyContext?: PregnancyContext;
    medicationContext?: MedicationRecord[];
  };

  // ── 2. Structural validation ─────────────────────────────────────────────
  const validationError = validateMessages(messages);
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 });
  }

  // ── 3. Sanitize all message content ──────────────────────────────────────
  const sanitized: ChatMessage[] = (messages as ChatMessage[]).map((m) => ({
    role: m.role,
    content: sanitizeUserInput(m.content),
  }));

  // ── 4. Health safety classification (deterministic, rule-based) ──────────
  const latestUserMessage = sanitized
    .filter((m) => m.role === "user")
    .at(-1)?.content ?? "";

  const classification = healthSafetyClassifier(latestUserMessage, sanitized);

  // Dev-only structured log — never logs sensitive content, never in production
  if (process.env.NODE_ENV === "development") {
    console.log("[Grod classifier]", {
      intent: classification.intent,
      riskLevel: classification.riskLevel,
      requiresEscalation: classification.requiresEscalation,
      hasPregnancyContext: Boolean(pregnancyContext),
      hasMedicationContext: Boolean(medicationContext && medicationContext.length > 0),
    });
  }

  const metadata: ResponseMetadata = {
    intent: classification.intent,
    riskLevel: classification.riskLevel,
    requiresEscalation: classification.requiresEscalation,
  };

  // ── 5. HIGH RISK — bypass AI, return deterministic emergency response ─────
  if (classification.requiresEscalation) {
    return NextResponse.json(
      {
        message: { role: "assistant", content: EMERGENCY_RESPONSE } satisfies ChatMessage,
        metadata,
      },
      { status: 200 }
    );
  }

  // ── 6. LOW / MEDIUM RISK — call AI with appropriate modular instruction ───
  try {
    const rawResponse = await sendToGemini(sanitized, {
      riskLevel: classification.riskLevel,
      intent: classification.intent,
      pregnancyContext: pregnancyContext ?? null,
      medicationContext: medicationContext ?? null,
    });

    // ── 7. Post-generation response safety check ───────────────────────────
    let finalContent = rawResponse;

    if (!isResponseSafe(rawResponse)) {
      if (process.env.NODE_ENV === "development") {
        console.warn("[Grod safety] Response failed post-generation safety check. Replacing with fallback.");
      }
      finalContent = SAFE_FALLBACK_RESPONSE;
    }

    const assistantMessage: ChatMessage = {
      role: "assistant",
      content: finalContent,
    };

    return NextResponse.json({ message: assistantMessage, metadata }, { status: 200 });

  } catch (err) {
    console.error("[/api/chat] AI error:", err);

    if (err instanceof GrodAIError) {
      if (err.code === "NO_API_KEY") {
        return NextResponse.json(
          { error: "AI service is not configured. Please contact support." },
          { status: 503 }
        );
      }
      if (err.code === "SAFETY_BLOCK") {
        return NextResponse.json(
          { error: "I wasn't able to respond to that. Please try rephrasing your question." },
          { status: 422 }
        );
      }
    }

    return NextResponse.json(
      { error: "Sorry, I could not respond right now. Please try again." },
      { status: 502 }
    );
  }
}