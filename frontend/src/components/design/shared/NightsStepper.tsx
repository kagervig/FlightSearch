"use client";

/** Minus and plus buttons around a stop's number of nights, which can also be typed. */

import { useState } from "react";

import { Minus, Plus } from "lucide-react";
import { MAX_NIGHTS, cityOf, type Stop } from "@/lib/sampleRouting";
import { cn } from "@/lib/utils";

interface NightsStepperProps {
  stop: Stop;
  onChange: (nights: number) => void;
  className?: string;
  buttonClassName?: string;
  max?: number;
  isTypeable?: boolean;
}

export function NightsStepper({ stop, onChange, className, buttonClassName, max = MAX_NIGHTS, isTypeable }: NightsStepperProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const city = cityOf(stop.code);
  const button = cn("flex h-11 w-9 shrink-0 items-center justify-center disabled:opacity-40", buttonClassName);
  const unit = stop.nights === 1 ? "night" : "nights";

  function handleType(text: string) {
    setDraft(text);
    const nights = Math.floor(Number(text));
    if (nights >= 1) onChange(Math.min(max, nights));
  }

  return (
    <span className={cn("inline-flex items-center", className)}>
      <button
        type="button"
        aria-label={`One night fewer in ${city}`}
        disabled={stop.nights <= 1}
        onClick={() => onChange(stop.nights - 1)}
        className={button}
      >
        <Minus className="h-4 w-4" />
      </button>
      <span aria-live="polite" className="whitespace-nowrap text-center tabular-nums">
        {isTypeable ? (
          <input
            type="text"
            inputMode="numeric"
            aria-label={`Nights in ${city}`}
            value={draft ?? stop.nights}
            onFocus={(e) => e.target.select()}
            onChange={(e) => handleType(e.target.value)}
            onBlur={() => setDraft(null)}
            className="h-11 w-12 rounded-lg border-2 border-(--d-ink) bg-transparent text-center"
          />
        ) : (
          stop.nights
        )}{" "}
        {unit}
      </span>
      <button
        type="button"
        aria-label={`One more night in ${city}`}
        disabled={stop.nights >= max}
        onClick={() => onChange(stop.nights + 1)}
        className={button}
      >
        <Plus className="h-4 w-4" />
      </button>
    </span>
  );
}
