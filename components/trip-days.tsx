"use client";

import { useState } from "react";
import type { Day, Stop } from "@/lib/trip";

const KIND_LABEL: Record<Stop["kind"], string> = {
  travel: "🚗 Travel",
  visit: "🏛️ Visit",
  meal: "🍲 Hot vegetarian food",
  rest: "🛏️ Rest",
};

function formatMinutes(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [
    hours && `${hours} ${hours === 1 ? "hour" : "hours"}`,
    rest && `${rest} min`,
  ]
    .filter(Boolean)
    .join(" ");
}

function StopCard({ stop }: { stop: Stop }) {
  return (
    <li className="rounded-xl border border-emerald-900/20 bg-white p-5">
      <p className="flex flex-wrap justify-between gap-x-4 font-semibold text-emerald-800">
        <span>{stop.time}</span>
        <span>{KIND_LABEL[stop.kind]}</span>
      </p>
      <h3 className="mt-1 text-2xl font-bold">{stop.title}</h3>
      <p className="mt-1">{stop.details}</p>
      <ul className="mt-3 space-y-1">
        {stop.travelMinutes && (
          <li>
            ⏱️ About {formatMinutes(stop.travelMinutes)}
            {stop.isEstimate && " (our estimate, allowing for rain)"}
          </li>
        )}
        {stop.indoors && <li>🏠 Indoors</li>}
        {stop.kind === "visit" && !stop.indoors && (
          <li>🌧️ Partly outdoors, so carry raincoats</li>
        )}
        {stop.steps && <li>🪜 {stop.steps}</li>}
        {stop.guide && <li>🗣️ {stop.guide}</li>}
      </ul>
      {stop.checkFirst && (
        <p className="mt-3 rounded-lg bg-amber-100 px-3 py-2">
          <strong>Check first:</strong> {stop.checkFirst}
        </p>
      )}
    </li>
  );
}

/** Day buttons, and the stops for whichever day is chosen. */
export function TripDays({ days }: { days: Day[] }) {
  const [dayId, setDayId] = useState(days[0].id);
  const day = days.find((d) => d.id === dayId) ?? days[0];

  return (
    <>
      <div role="group" aria-label="Choose a day" className="mt-4 flex flex-wrap gap-2">
        {days.map((d) => (
          <button
            key={d.id}
            type="button"
            aria-pressed={d.id === day.id}
            onClick={() => setDayId(d.id)}
            className="min-h-14 grow rounded-xl border-2 border-emerald-800 bg-white px-4 font-bold text-emerald-900 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-amber-500 aria-pressed:bg-emerald-800 aria-pressed:text-white"
          >
            {d.label}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <h2 className="mt-6 text-3xl font-bold">{day.title}</h2>
      </div>
      <ol className="mt-4 space-y-4">
        {day.stops.map((stop) => (
          <StopCard key={`${day.id}-${stop.time}`} stop={stop} />
        ))}
      </ol>
    </>
  );
}
