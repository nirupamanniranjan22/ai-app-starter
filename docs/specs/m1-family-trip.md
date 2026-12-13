# Spec: Agumbe family trip

**Milestone:** M1 · **Status:** Done

> The AI drafted **Why**, **Done when** and **Not now** from the trip request. The owner approved them on 12 December 2026.

## 1. Why
As a family travelling with senior parents and a toddler, we want our 3-day Agumbe trip on everyone's phone, so that each of us can see what's next, where we'll eat a hot vegetarian meal, and how to stay dry and safe.

## 2. Done when
- [x] When I open `/agumbe` on a phone, I see the trip in large text, with no sign-in.
- [x] When I tap a day, I see its stops in order, with travel times, hot vegetarian meals and rest breaks.
- [x] When I look at a stop, I see whether it's indoors, whether it has steps, and whether to arrange a guide.
- [x] When I tick a packing or to-do item and come back later on the same phone, it's still ticked.
- [x] When my phone can't save ticks, the rest of the app still works and I see a short message.

## 3. Not now
- Sharing ticks between phones (needs a database)
- Sign-in, names, phone numbers or booking details (the link is public)
- AI chat, changing the plan inside the app, live weather, maps and bookings
- Working with no internet (the printed plan covers that)

---

## 4. Plan
- **Files:**
  - `data/agumbe-trip.json`: the whole plan, in one place that's easy to edit
  - `lib/trip.ts`: Zod schema that checks the file
  - `app/agumbe/page.tsx`: the trip page (server)
  - `components/trip-days.tsx`: the day buttons and stops (browser)
  - `components/trip-checklist.tsx`: the tick boxes (browser)
  - `app/page.tsx`: a link to the trip and a changelog line
- **Data shapes:**
  - `Trip`: title, dates, days, rain rule, packing list, to-do list, "check before you go" notes
  - `Day`: date, title, stops
  - `Stop`: time of day, title, details, kind (travel, visit, meal or rest), and optional `indoors`, `steps`, `guide`, `travelMinutes` and `isEstimate`
  - Anything unconfirmed, such as hotel, guides and opening hours, is labelled "check first"
- **Model call:** none. The plan is fixed data, so it opens quickly, uses no Gemini quota and can't invent a travel time.
- **No new dependencies.** Ticks are saved in each phone's own browser.

## 5. Tasks
- [x] 1. Add the trip data and its Zod schema
- [x] 2. Build `/agumbe` with the summary, rain rule, day buttons and stops
- [x] 3. Add the packing and to-do lists that remember ticks
- [x] 4. Link it from the home page and update the changelog
- [x] 5. Test at phone size with large text, then run the checklist

## 6. Check
- [x] Every line in "Done when" is true
- [x] `docs/critic-checklist.md` passes
- [x] `npm run lint` and `npm run build` pass

**Known gap:** tested on the laptop at phone size. Still to do: try it on a real phone after it goes live.
