import { google } from "@ai-sdk/google";
import {
  RetryError,
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
} from "ai";
import { describeGeminiError, hasGeminiKey } from "@/lib/gemini-errors";
import { GEMINI_MODEL } from "@/lib/model";
import { CHAT_INSTRUCTIONS, chatRequestSchema } from "@/lib/trip-chat";

const UNAVAILABLE_MESSAGE =
  "The chat isn't available right now. Please wait a minute and try again. The trip plan still works.";

/**
 * POST /api/trip-chat
 *
 * Streams an answer about the trip. The plan and the rules are added here,
 * on the server, so the browser can't replace them.
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Please ask a shorter question, in text only." },
      { status: 400 },
    );
  }

  if (!hasGeminiKey()) {
    return Response.json({ error: UNAVAILABLE_MESSAGE }, { status: 503 });
  }

  const result = streamText({
    model: google(GEMINI_MODEL),
    instructions: CHAT_INSTRUCTIONS,
    messages: parsed.data.messages,
    maxOutputTokens: 400,
    // Stop after 30 seconds, or when the traveller taps Stop.
    abortSignal: AbortSignal.any([request.signal, AbortSignal.timeout(30_000)]),
    // Log only a safe summary: the raw error may echo request details.
    onError: ({ error }) =>
      console.error(
        describeGeminiError(
          RetryError.isInstance(error) ? error.lastError : error,
        ),
      ),
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: result.stream,
      onError: () => UNAVAILABLE_MESSAGE,
    }),
  });
}
