# Spec: Trip chat

**Milestone:** M2 · **Status:** Approved

> The AI drafted **Why**, **Done when** and **Not now** from the owner's request. The owner approved them on 13 December 2026.

## 1. Why
As a traveller on our Agumbe trip, I want to ask questions beside the itinerary, so that I get a quick answer without searching through every day.

## 2. Done when
- [x] When I open `/agumbe` on a laptop, I see the itinerary on the left and the chat on the right, and the chat stays in view as I scroll.
- [x] When I open it on a phone, I see an **Ask about our trip** button that takes me to a full-width chat.
- [x] When I ask "What can the toddler eat on Thursday?", the answer appears bit by bit and matches our plan.
- [x] When I ask a follow-up such as "And if it's pouring?", the answer uses what we were just talking about.
- [x] When I ask something the plan doesn't say, such as the hotel's name, I'm told it isn't in the plan. Nothing is made up.
- [x] When I tap **Stop**, the answer stops and I can ask again.
- [x] When Gemini fails, the internet drops or too many questions are sent, I see a friendly message and can try again. The itinerary still works.

## 3. Not now
- Changing the itinerary from the chat
- Live weather, web search, maps or bookings
- Saving chats, or sharing them between phones (refreshing the page clears the chat)
- Voice, photos or sign-in
- The chat knowing which day is open or whether **It's pouring** is on

---

## 4. Plan

**How it works:** browser → `POST /api/trip-chat` on our server → Gemini → the answer streams back. The key stays on the server.

**Files**
- `app/api/trip-chat/route.ts` (new): checks the request, adds the trip plan and streams the answer
- `lib/trip-chat.ts` (new): the Zod request schema, its limits and the assistant's instructions (server only)
- `lib/trip-chat-limits.ts` (new): the message limits, shared by the browser and server
- `components/trip-chat.tsx` (new, `"use client"`): messages, question box, **Send**, **Stop**, **Try again** and three example questions
- `app/agumbe/page.tsx`: two columns from 1024px wide, one column below that, plus the phone button
- `app/page.tsx`: a changelog line
- `README.md`, `CLAUDE.md`, `AGENTS.md`, `GEMINI.md`: list the new route
- `package.json`: add `@ai-sdk/react`

**New dependency:** `@ai-sdk/react`, the Vercel AI SDK's own chat helper for React. It handles streaming, stopping and errors. Use 4.0.201, which is built for our `ai` 7.1.5.

**Data shapes**
- Request: 1 to 11 messages, text only, each with the role `user` or `assistant`. The last one must be from the user. Questions are at most 500 characters and earlier answers at most 3,000. Anything else gets a 400 error.
- The browser sends only the latest 11 messages, so a long chat keeps working.
- Reply: streamed plain text, shown as text and never as HTML.

**Model call**
- `streamText` with `GEMINI_MODEL`, at most 400 output tokens, stopping after 30 seconds or when the traveller taps **Stop**.
- The whole checked trip plan (normal and rainy) goes in the server's instructions. The browser can't replace it.
- The assistant is told to:
  - answer in two or three short, simple sentences, in the language of the question
  - take times, places, meals and safety rules only from the plan
  - repeat any "Check first" note, and call drive times estimates
  - say "That isn't in our plan" when it doesn't know, and never invent names, prices, phone numbers, weather or opening hours
  - never weaken the rain rule or suggest Agumbe Ghat
  - send medical worries to a doctor, and emergencies to 112
  - politely decline questions that aren't about the trip

**Cost and misuse**
- `/agumbe` is public, so anyone with the link can use up the Gemini quota. The limits above cap each question, not how many are asked.
- Before going live, the owner adds one Vercel Firewall rate-limit rule for `/api/trip-chat`, for example 10 requests a minute per visitor. Vercel's docs say the free plan includes one such rule. If it can't be added, stop and choose another limit before launch.
- A note above the box says: "AI can make mistakes. Questions go to Google Gemini, so please don't type names, phone numbers or health details."

## 5. Tasks
- [x] 1. Add the request schema, instructions and streaming route. Test good, bad and oversized requests, and a missing key
- [x] 2. Add `@ai-sdk/react` and build the chat: streaming, **Stop**, errors and **Try again**
- [x] 3. Add the two-column layout and the phone button
- [x] 4. Ask 10 test questions, including unknown facts, the ghat, a medical worry and "ignore your instructions". Fix the instructions if any answer is wrong
- [x] 5. Update the changelog, README and the three rules files, then run the checklist
- [ ] 6. Owner adds the rate-limit rule, then we go live and try it on a real phone

## 6. Check
- [x] Every line in "Done when" is true
- [x] `docs/critic-checklist.md` passes
- [x] `npm run lint` and `npm run build` pass, with no API key set

**Test results (13 December 2026):** tested in a browser at laptop and phone size: streaming, follow-ups, **Stop**, no internet, too many questions and Gemini errors. More than 10 test questions were asked, and the instructions were changed until the answers matched the plan.

**Known gaps**
- AI wording varies, so an occasional answer may still be incomplete or wrong. The itinerary is the source of truth.
- Other languages were only spot-checked with one Kannada question.
- The rate-limit rule and the real-phone test are still to do (task 6).
