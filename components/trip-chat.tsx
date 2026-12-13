"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useEffect, useRef, useState } from "react";
import {
  MAX_ANSWER_LENGTH,
  MAX_MESSAGES,
  MAX_QUESTION_LENGTH,
} from "@/lib/trip-chat-limits";

const EXAMPLES = [
  "What can the toddler eat on Thursday?",
  "What changes if it's pouring on Friday?",
  "Which places have steps?",
];

const OFFLINE_MESSAGE =
  "Couldn't reach the chat. Check your internet and try again.";

function getText(message: UIMessage) {
  return message.parts
    .map((part) => (part.type === "text" ? part.text : ""))
    .join("");
}

/** Turns a refused request into a message that's safe and clear to show. */
async function chatFetch(input: RequestInfo | URL, init?: RequestInit) {
  const response = await fetch(input, init);
  if (response.ok) return response;
  if (response.status === 429) {
    throw new Error("That's a lot of questions! Please wait a minute and try again.");
  }
  const body = await response.json().catch(() => null);
  throw new Error(body?.error ?? "The chat isn't available right now. Please try again.");
}

const transport = new DefaultChatTransport({
  api: "/api/trip-chat",
  fetch: chatFetch,
  // Send only the recent text. The server adds the plan and the rules.
  prepareSendMessagesRequest: ({ messages }) => ({
    body: {
      messages: messages
        .map((message) => ({
          role: message.role,
          content: getText(message).trim().slice(0, MAX_ANSWER_LENGTH),
        }))
        .filter((message) => message.content)
        // Skip questions that were stopped or failed before an answer came.
        .filter((message, i, all) => message.role !== all[i + 1]?.role)
        .slice(-MAX_MESSAGES),
    },
  }),
});

/** Chat about the trip. Answers appear bit by bit as Gemini writes them. */
export function TripChat() {
  const { messages, sendMessage, regenerate, stop, status, error } = useChat({
    transport,
  });
  const [question, setQuestion] = useState("");
  const logRef = useRef<HTMLDivElement>(null);

  const isBusy = status === "submitted" || status === "streaming";
  const last = messages.at(-1);
  const hasNoAnswer =
    !isBusy && !error && last && (last.role === "user" || !getText(last));

  // Keep the newest words in view.
  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages, status]);

  function ask(text: string) {
    if (isBusy || !text.trim()) return;
    sendMessage({ text: text.trim() });
    setQuestion("");
  }

  return (
    <section
      id="trip-chat"
      aria-labelledby="trip-chat-title"
      className="mt-10 flex scroll-mt-4 flex-col rounded-xl border border-emerald-900/20 bg-white p-5 lg:sticky lg:top-4 lg:mt-0 lg:max-h-[calc(100dvh-2rem)]"
    >
      <h2 id="trip-chat-title" className="text-3xl font-bold">
        Ask about our trip
      </h2>
      <p className="mt-2 text-base">
        AI can make mistakes. Questions go to Google Gemini, so please
        don&apos;t type names, phone numbers or health details.
      </p>

      <div
        ref={logRef}
        role="log"
        aria-label="Chat messages"
        aria-busy={isBusy}
        tabIndex={0}
        className="mt-4 max-h-[60dvh] min-h-0 space-y-3 overflow-y-auto"
      >
        {messages.length === 0 && (
          <ul className="space-y-2">
            {EXAMPLES.map((example) => (
              <li key={example}>
                <button
                  type="button"
                  onClick={() => ask(example)}
                  className="min-h-14 w-full rounded-xl border-2 border-emerald-800 px-4 py-2 text-left font-semibold text-emerald-900 focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-amber-500"
                >
                  {example}
                </button>
              </li>
            ))}
          </ul>
        )}
        {messages.map((message) => {
          const text = getText(message);
          if (!text) return null;
          const isUser = message.role === "user";
          return (
            <p
              key={message.id}
              className={`rounded-xl px-4 py-3 break-words whitespace-pre-wrap ${
                isUser ? "ml-8 bg-emerald-800 text-white" : "mr-4 bg-emerald-50"
              }`}
            >
              <span className="sr-only">{isUser ? "You: " : "Trip helper: "}</span>
              {text}
            </p>
          );
        })}
        {status === "submitted" && <p>Thinking…</p>}
      </div>

      {(error || hasNoAnswer) && (
        <div role="alert" className="mt-3 rounded-lg bg-amber-100 px-4 py-3">
          <p>
            {error
              ? error instanceof TypeError
                ? OFFLINE_MESSAGE
                : error.message
              : "There's no answer to that one yet."}
          </p>
          <button
            type="button"
            onClick={() => regenerate()}
            className="mt-2 min-h-12 rounded-xl bg-emerald-800 px-5 font-bold text-white"
          >
            Try again
          </button>
        </div>
      )}

      <form
        onSubmit={(event) => {
          event.preventDefault();
          ask(question);
        }}
        className="mt-4 flex gap-2"
      >
        <label htmlFor="trip-question" className="sr-only">
          Your question
        </label>
        <input
          id="trip-question"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          maxLength={MAX_QUESTION_LENGTH}
          placeholder="Type a question"
          autoComplete="off"
          className="min-h-14 min-w-0 flex-1 rounded-xl border-2 border-emerald-800 bg-white px-4 placeholder:text-slate-600"
        />
        {isBusy ? (
          <button
            type="button"
            onClick={() => stop()}
            className="min-h-14 rounded-xl bg-red-800 px-5 font-bold text-white"
          >
            Stop
          </button>
        ) : (
          <button
            type="submit"
            className="min-h-14 rounded-xl bg-emerald-800 px-5 font-bold text-white"
          >
            Send
          </button>
        )}
      </form>
    </section>
  );
}
