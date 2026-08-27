/**
 * app/api/medications/extract/route.ts
 * POST /api/medications/extract
 *
 * Multimodal Prescription Image Extraction using Gemini 2.0 Flash.
 *
 * Pipeline:
 *   Image payload validation
 *   -> Gemini Vision structured prompt
 *   -> Backend JSON parsing & sanitization
 *   -> Validation of extracted fields & confidence rating
 *   -> Structured response for user verification
 *
 * CRITICAL SAFETY: Gemini must NOT invent missing fields.
 * If unreadable -> marked null / unclear.
 * User must explicitly confirm before anything is saved.
 *
 * SDK: @google/genai (v2.x)
 */

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { GoogleGenAI } from "@google/genai";
import type { PrescriptionExtractionResult, ExtractedPrescriptionMedication } from "@/types";

export const maxDuration = 45;

const PRESCRIPTION_EXTRACTION_SYSTEM_PROMPT = `\
You are an expert, safety-first prescription analysis assistant for Grod.

Your task is to analyze the uploaded prescription image and extract ONLY the medication information that is clearly and legibly visible.

STRICT CLINICAL EXTRACTION RULES:
1. Extract only what you can clearly read with high certainty.
2. NEVER guess, extrapolate, or invent missing information, drug names, strengths, dosages, or durations.
3. If any field is partially legible, blurry, or missing, set its value to null and list the field name in unclearFields.
4. If a drug name is handwriting that is ambiguous or hard to read, assign confidence: "low" and add a warning.
5. Identify all distinct medications if multiple drugs are listed.
6. For each medication, extract:
   - name: Brand or generic medication name (string, or "Unclear medication name" if illegible)
   - strength: e.g. "500 mg", "10 mg/5 mL", "250 mcg", or null
   - form: e.g. "tablet", "capsule", "syrup", "suspension", "ointment", "inhaler", or null
   - route: e.g. "oral", "topical", "ophthalmic", or null
   - frequency: e.g. "3 times daily", "once daily at bedtime", "every 8 hours", or null
   - duration: e.g. "7 days", "14 days", "1 month", or null
   - instructions: e.g. "take with food", "finish entire course", or null
   - confidence: "high" (clearly typed/clean handwriting), "medium" (minor ambiguity), or "low" (heavily blurred/unclear)

OUTPUT FORMAT:
You MUST respond with a valid JSON object ONLY (no markdown formatting, no explanations outside JSON):
{
  "medications": [
    {
      "name": "Amoxicillin",
      "strength": "500 mg",
      "form": "capsule",
      "route": "oral",
      "frequency": "3 times daily",
      "duration": "7 days",
      "instructions": "Take after meals",
      "confidence": "high"
    }
  ],
  "unclearFields": [],
  "warnings": []
}`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { imageBase64, mimeType } = body as {
      imageBase64?: string;
      mimeType?: string;
    };

    if (!imageBase64 || typeof imageBase64 !== "string") {
      return NextResponse.json(
        { error: "Image data is required." },
        { status: 400 }
      );
    }

    const cleanMimeType = mimeType || "image/jpeg";
    const allowedMimeTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/heic",
      "image/heif",
    ];

    if (!allowedMimeTypes.includes(cleanMimeType.toLowerCase())) {
      return NextResponse.json(
        { error: "Unsupported image format. Please upload a JPG, PNG, or WebP image." },
        { status: 400 }
      );
    }

    // Strip data URL prefix if present
    const base64Data = imageBase64.replace(/^data:image\/[a-z0-9-+.]+;base64,/, "");

    // Validate size (max 10MB)
    if (base64Data.length > 10 * 1024 * 1024 * 1.37) {
      return NextResponse.json(
        { error: "Image size is too large. Please upload an image under 10MB." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GROD_AI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "AI service is not configured. Please add GROD_AI_API_KEY to .env.local." },
        { status: 503 }
      );
    }

    // @google/genai v2.x API
    const ai = new GoogleGenAI({ apiKey });

    const result = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      config: {
        systemInstruction: PRESCRIPTION_EXTRACTION_SYSTEM_PROMPT,
        responseMimeType: "application/json",
      },
      contents: [
        {
          role: "user",
          parts: [
            {
              inlineData: {
                data: base64Data,
                mimeType: cleanMimeType,
              },
            },
            { text: "Analyze this prescription image and return structured medication data in JSON." },
          ],
        },
      ],
    });

    const rawText = result.text;
    if (!rawText) {
      return NextResponse.json(
        { error: "Could not analyze the image. Please try again with a clearer picture." },
        { status: 422 }
      );
    }

    // Clean any markdown code blocks if present
    const cleanedJsonText = rawText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    let parsedResult: PrescriptionExtractionResult;
    try {
      parsedResult = JSON.parse(cleanedJsonText);
    } catch (parseErr) {
      console.error("[Prescription Extract] JSON Parse Error:", parseErr, rawText);
      return NextResponse.json(
        {
          error: "We could not reliably read this prescription. Please try another image or enter the medication manually.",
        },
        { status: 422 }
      );
    }

    // Validate structure & normalize
    const validatedMedications: ExtractedPrescriptionMedication[] = Array.isArray(
      parsedResult.medications
    )
      ? parsedResult.medications.map((m: any) => ({
          name: String(m.name || "Unclear medication name").trim(),
          strength: m.strength ? String(m.strength).trim() : null,
          form: m.form ? String(m.form).trim() : null,
          route: m.route ? String(m.route).trim() : null,
          frequency: m.frequency ? String(m.frequency).trim() : null,
          duration: m.duration ? String(m.duration).trim() : null,
          instructions: m.instructions ? String(m.instructions).trim() : null,
          confidence:
            m.confidence === "high" || m.confidence === "medium" || m.confidence === "low"
              ? m.confidence
              : "medium",
        }))
      : [];

    const finalResult: PrescriptionExtractionResult = {
      medications: validatedMedications,
      unclearFields: Array.isArray(parsedResult.unclearFields)
        ? parsedResult.unclearFields.map(String)
        : [],
      warnings: Array.isArray(parsedResult.warnings)
        ? parsedResult.warnings.map(String)
        : [],
    };

    if (finalResult.medications.length === 0) {
      finalResult.warnings.push(
        "No clear medication names could be identified in this image. Please double check the image clarity or enter details manually."
      );
    }

    return NextResponse.json(finalResult, { status: 200 });

  } catch (err) {
    console.error("[Prescription Extract API Error]:", err);
    return NextResponse.json(
      { error: "An error occurred while analyzing the prescription image. Please try again." },
      { status: 500 }
    );
  }
}

