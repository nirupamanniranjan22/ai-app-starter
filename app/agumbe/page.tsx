import type { Metadata } from "next";
import { TripChecklist } from "@/components/trip-checklist";
import { TripDays } from "@/components/trip-days";
import { TripTips } from "@/components/trip-tips";
import { trip } from "@/lib/trip";

export const metadata: Metadata = {
  title: trip.title,
  description: trip.summary,
  // The link is for family, so ask search engines not to list it.
  robots: { index: false, follow: false },
};

export default function AgumbePage() {
  return (
    <main className="flex-1 bg-emerald-50 text-xl leading-relaxed text-slate-900">
      <header className="bg-emerald-900 px-5 py-8 text-white">
        <div className="mx-auto max-w-2xl">
          <h1 className="text-4xl font-bold">{trip.title}</h1>
          <p className="mt-2 font-semibold">{trip.dates}</p>
          <p className="mt-1">{trip.summary}</p>
        </div>
      </header>

      <div className="mx-auto max-w-2xl px-5 py-6">
        <p className="rounded-xl bg-red-800 px-5 py-4 font-semibold text-white">
          ☔ {trip.rainRule}
        </p>
        <p className="mt-4">
          In an emergency, call{" "}
          <a href="tel:112" className="font-bold text-red-800 underline">
            112
          </a>
          .
        </p>

        <TripDays days={trip.days} />
        <TripTips tips={trip.tips} />
        <TripChecklist title="Packing list" items={trip.packing} />
        <TripChecklist title="To do before we go" items={trip.todo} />

        <p className="mt-8 text-lg">
          Ticks are saved on this phone only. Nothing is booked yet, so check
          all times again before travelling.
        </p>
      </div>
    </main>
  );
}
