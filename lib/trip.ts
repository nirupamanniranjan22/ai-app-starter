import { z } from "zod";
import tripData from "@/data/agumbe-trip.json";

const stopSchema = z
  .strictObject({
    time: z.string().min(1),
    title: z.string().min(1),
    details: z.string().min(1),
    kind: z.enum(["travel", "visit", "meal", "rest"]),
    indoors: z.boolean().optional(),
    steps: z.string().optional(),
    guide: z.string().optional(),
    travelMinutes: z.number().int().positive().optional(),
    /** True when the travel time is our own guess, not a timetable. */
    isEstimate: z.boolean().optional(),
    /** Something to confirm before relying on this stop. */
    checkFirst: z.string().optional(),
    walking: z.enum(["none", "little", "some"]).optional(),
    toddlerMeal: z.string().optional(),
  })
  .refine((stop) => stop.kind !== "visit" || stop.walking, {
    error: "Every visit needs a walking level",
  })
  .refine((stop) => stop.kind !== "meal" || stop.toddlerMeal, {
    error: "Every meal needs a mild toddler option",
  });

const daySchema = z.strictObject({
  id: z.string().min(1),
  label: z.string().min(1),
  title: z.string().min(1),
  stops: z.array(stopSchema).min(1),
  /** Heading for the rainy plan, when the normal one doesn't fit. */
  rainTitle: z.string().min(1).optional(),
  /** What to do instead when it's pouring. */
  rainStops: z.array(stopSchema).min(1),
});

// No commas in ids: the checklist saves ticked ids as "a,b,c".
const itemSchema = z.strictObject({
  id: z.string().regex(/^[a-z-]+$/),
  text: z.string().min(1),
});

const tipSchema = z.strictObject({
  id: z.string().min(1),
  title: z.string().min(1),
  lines: z.array(z.string().min(1)).min(1),
});

const tripSchema = z.strictObject({
  title: z.string().min(1),
  dates: z.string().min(1),
  summary: z.string().min(1),
  rainRule: z.string().min(1),
  days: z.array(daySchema).min(1),
  tips: z.array(tipSchema),
  todo: z.array(itemSchema),
  packing: z.array(itemSchema),
});

export type Stop = z.infer<typeof stopSchema>;
export type Day = z.infer<typeof daySchema>;
export type Tip = z.infer<typeof tipSchema>;
export type ChecklistItem = z.infer<typeof itemSchema>;

/** The trip plan. A mistake in the JSON file stops the build. */
export const trip = tripSchema.parse(tripData);
