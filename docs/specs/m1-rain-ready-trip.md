# Spec: Rain-ready Agumbe trip

**Milestone:** M1 · **Status:** Done

> This improves the trip page already live at `/agumbe` (see `m1-family-trip.md`). The AI drafted **Why**, **Done when** and **Not now** from the owner's request. The owner approved them on 12 December 2026.

## 1. Why
As a family with two senior parents and a toddler, we want a trip plan that changes when it pours, so that we stay dry, walk little, rest at midday and always know where the next hot vegetarian meal is.

## 2. Done when
- [x] When I tap **It's pouring**, I see each day's dry plan instead of the normal one, and I can tap back.
- [x] When I look at any of the three days, I see a midday rest, and how much walking each visit needs.
- [x] When I look at a meal, I see a mild option for the toddler.
- [x] When I open the tips, I see help for leeches, cash, slippery floors, health, the car and the driver.
- [x] When something isn't confirmed (hotel, guide, hours, covered areas), I see "Check first".
- [x] When I open the updated app, the ticks I already made are still there.

## 3. Not now
- Live weather (a person decides when it's pouring)
- Sharing ticks between phones, sign-in, names, phone numbers or booking details
- AI chat, maps, or booking inside the app

---

## 4. Plan

**The trip** (one private car and driver from Bangalore and back, so no train)

| Day | Normal plan | If it's pouring |
|---|---|---|
| Tue 6 July | Drive to Shivamogga with breaks, sleep | Leave earlier, or wait if roads are bad |
| Wed 7 | Palace museum, drive to Sringeri, rest, evening temple visit | Museum only, then rest. Move the temple to Thursday |
| Thu 8 | Guided Sringeri temple visit, hot lunch, long rest, short Agumbe drive | Temple between showers, hot lunch, rest. Skip Agumbe |
| Fri 9 | Guided Kuvempu Kavi Mane visit, hot lunch, rest in Shivamogga | Stay in the covered rooms, or go straight to Shivamogga |
| Sat 10 | Drive home with breaks | Leave later, or stay another night if there's an alert |

- The route goes through Thirthahalli both ways and never uses Agumbe Ghat. We still want a driver with monsoon ghat experience.
- Optional extra if everyone feels fresh: Hariharapura temple, about 20 km from Sringeri.
- Toddler meals: plain idli, curd rice, rice with mild dal, or banana.
- Leeches: stay on paved paths, wear long socks and check feet and legs. Slide a leech off with a fingernail or card, wash and cover the bite. Don't burn it. See a doctor if it's in the nose, mouth or eye, or if bleeding doesn't stop.
- Cash: withdraw in Bangalore or Shivamogga. We couldn't confirm ATMs or phone signal in Agumbe.

**Files**
- `data/agumbe-trip.json`: new plan, dry plans, toddler meals and tips
- `lib/trip.ts`: new fields in the Zod schema
- `components/trip-days.tsx`: the **It's pouring** button and new labels
- `components/trip-tips.tsx`: the tips (new)
- `app/agumbe/page.tsx`: shows the tips
- `app/page.tsx`: a changelog line

**Data shapes**
- `Day` gains `rainStops`: the stops to show when it's pouring
- `Stop` gains `walking` (`none`, `little` or `some`) and `toddlerMeal`
- `Trip` gains `tips`: a title and a few short lines each
- Existing checklist ids stay the same, so ticks are kept. The train item is removed and new items get new ids

**Model call:** none. **New dependencies:** none.

## 5. Tasks
- [x] 1. Update the trip data and its schema
- [x] 2. Add the **It's pouring** button, walking labels and toddler meals
- [x] 3. Add the tips section and new checklist items
- [x] 4. Update the changelog, test at phone size and run the checklist

## 6. Check
- [x] Every line in "Done when" is true
- [x] `docs/critic-checklist.md` passes
- [x] `npm run lint` and `npm run build` pass

**Known gap:** tested on the laptop at phone size. Still to do: try it on a real phone after it goes live.
