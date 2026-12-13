import { google } from "@ai-sdk/google";
import { generateText } from "ai";
import {
  MISSING_KEY_MESSAGE,
  describeGeminiError,
  hasGeminiKey,
} from "@/lib/gemini-errors";
import { GEMINI_MODEL } from "@/lib/model";

// One is picked at random per click, so the tips don't repeat one theme.
const TOPICS = [
  "food and drinking water",
  "road and taxi travel",
  "train travel",
  "hot weather",
  "money and cards",
  "passports and documents",
  "avoiding common scams",
  "trekking and the outdoors",
];

/**
 * POST /api/safety-tip
 *
 * Asks Gemini for one short safety tip for travelling in India: a useful way
 * to check the connection from the landing page. POST, so it only runs when
 * someone clicks the button (never on prefetch or at build time).
 */
export async function POST() {
  if (!hasGeminiKey()) {
    return Response.json({ error: MISSING_KEY_MESSAGE }, { status: 503 });
  }

  const topic = TOPICS[Math.floor(Math.random() * TOPICS.length)];

  try {
    const { text } = await generateText({
      model: google(GEMINI_MODEL),
      system:
        "You give practical, calm, family-friendly safety tips for people travelling in India. Reply with one tip, two sentences at most. Give only widely accepted advice. Do not include phone numbers, statistics, medicine doses or claims about specific places, and do not stereotype people or communities. No preamble.",
      prompt: `Give me a safety tip about ${topic}.`,
      maxOutputTokens: 120,
    });
    return Response.json({ tip: text.trim(), model: GEMINI_MODEL });
  } catch (error) {
    return Response.json(
      { error: describeGeminiError(error) },
      { status: 502 },
    );
  }
}
