import type { Tip } from "@/lib/trip";

/** Monsoon tips. Tap a title to open it. */
export function TripTips({ tips }: { tips: Tip[] }) {
  return (
    <section className="mt-10">
      <h2 className="text-3xl font-bold">Monsoon tips</h2>
      <p className="mt-1">Tap one to open it.</p>
      <div className="mt-3 divide-y divide-emerald-900/20 rounded-xl border border-emerald-900/20 bg-white px-4">
        {tips.map((tip) => (
          <details key={tip.id}>
            <summary className="min-h-14 cursor-pointer py-3 font-bold">
              {tip.title}
            </summary>
            <ul className="list-disc space-y-2 pb-4 pl-6">
              {tip.lines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </section>
  );
}
