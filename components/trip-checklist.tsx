"use client";

import { useSyncExternalStore } from "react";
import type { ChecklistItem } from "@/lib/trip";

// Ticks live in this phone's browser only, saved as "id,id,id".
const STORAGE_KEY = "agumbe-trip-ticks";
const listeners = new Set<() => void>();
let canSave = true;
let unsavedTicks = ""; // used when the browser won't save

function readTicks() {
  if (!canSave) return unsavedTicks;
  try {
    return localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    canSave = false;
    return unsavedTicks;
  }
}

function writeTicks(ticks: string) {
  unsavedTicks = ticks;
  try {
    localStorage.setItem(STORAGE_KEY, ticks);
  } catch {
    canSave = false;
  }
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  window.addEventListener("storage", notify);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", notify);
  };
}

type Props = { title: string; items: ChecklistItem[] };

/** A list of tick boxes that this phone remembers. */
export function TripChecklist({ title, items }: Props) {
  const saved = useSyncExternalStore(subscribe, readTicks, () => "");
  const saving = useSyncExternalStore(subscribe, () => canSave, () => true);
  const ticked = new Set(saved.split(",").filter(Boolean));
  const doneCount = items.filter((item) => ticked.has(item.id)).length;

  function toggle(id: string) {
    const next = new Set(readTicks().split(",").filter(Boolean));
    if (!next.delete(id)) next.add(id);
    writeTicks([...next].join(","));
  }

  return (
    <section className="mt-10">
      <h2 className="text-3xl font-bold">{title}</h2>
      <p className="mt-1">
        {doneCount} of {items.length} done
      </p>
      {!saving && (
        <p role="status" className="mt-3 rounded-lg bg-amber-100 px-3 py-2">
          This phone can&apos;t save your ticks. They will clear when you close
          the page.
        </p>
      )}
      <ul className="mt-3 divide-y divide-emerald-900/20 rounded-xl border border-emerald-900/20 bg-white px-4">
        {items.map((item) => (
          <li key={item.id}>
            <label className="flex min-h-14 cursor-pointer items-center gap-4 py-3">
              <input
                type="checkbox"
                checked={ticked.has(item.id)}
                onChange={() => toggle(item.id)}
                className="peer size-7 shrink-0 accent-emerald-800"
              />
              <span className="peer-checked:line-through peer-checked:opacity-70">
                {item.text}
              </span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}
