"use client";

/** Five poster slots: the chosen cities, then empty places that lead back to the search field. */

import { Plus, X } from "lucide-react";
import { Poster } from "@/components/posters/Poster";
import { NightsStepper } from "@/components/shared/NightsStepper";
import { placeOf } from "@/lib/citySearch";
import { MAX_NIGHTS, MAX_STOPS } from "@/lib/trips";
import { cn } from "@/lib/utils";
import type { TripPlan } from "./tripPlan";

const SLOT = "h-56 rounded-2xl lg:h-[clamp(200px,34vh,300px)]";

export function CitySlots({ plan, onAdd }: { plan: TripPlan; onAdd: () => void }) {
  const emptyCount = MAX_STOPS - plan.stops.length;

  function handleRemove(e: React.MouseEvent<HTMLButtonElement>, code: string) {
    const list = e.currentTarget.closest("ul");
    const index = plan.stops.findIndex((s) => s.code === code);
    plan.removeStop(code);
    // The slot goes away, so the keyboard moves to whatever took its place
    requestAnimationFrame(() => list?.children[index]?.querySelector("button")?.focus());
  }

  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
      {plan.stops.map((stop) => {
        const city = placeOf(stop.code);
        return (
          <li key={stop.code} className={cn(SLOT, "relative overflow-hidden")}>
            <Poster code={stop.code} className="absolute inset-0" />
            <div className="relative flex h-full flex-col p-3">
              <div className="flex items-start justify-between">
                <h2 className="display-type pt-1 text-2xl leading-tight font-bold">{city}</h2>
                <button
                  type="button"
                  aria-label={`Remove ${city}`}
                  onClick={(e) => handleRemove(e, stop.code)}
                  className="-mt-1 -mr-2 flex h-11 w-9 shrink-0 items-center justify-center"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <NightsStepper
                city={city}
                nights={stop.nights}
                max={MAX_NIGHTS}
                onChange={(nights) => plan.setNights(stop.code, nights)}
                className="mt-auto self-start rounded-full bg-(--d-panel) font-semibold"
              />
            </div>
          </li>
        );
      })}
      {Array.from({ length: emptyCount }, (_, i) => (
        // One empty slot is enough of a prompt on a phone
        <li key={`empty-${i}`} className={cn(i > 0 && "hidden lg:block")}>
          <button
            type="button"
            onClick={onAdd}
            className={cn(SLOT, "flex w-full flex-col items-center justify-center gap-2 border-2 border-dashed border-(--d-ink) font-semibold hover:bg-(--d-panel)")}
          >
            <Plus className="h-6 w-6" />
            Add a city
          </button>
        </li>
      ))}
    </ul>
  );
}
