"use client";

/** Minus and plus buttons around the number of nights in a city, which can also be typed. */

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface NightsStepperProps {
  city: string;
  nights: number;
  max: number;
  onChange: (nights: number) => void;
  className?: string;
  buttonClassName?: string;
  isTypeable?: boolean;
}

export function NightsStepper({ city, nights, max, onChange, className, buttonClassName, isTypeable }: NightsStepperProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const button = cn("flex h-11 w-9 shrink-0 items-center justify-center disabled:opacity-40", buttonClassName);
  const unit = nights === 1 ? "night" : "nights";

  function handleType(text: string) {
    setDraft(text);
    const typed = Math.floor(Number(text));
    if (typed >= 1) onChange(Math.min(max, typed));
  }

  return (
    <span className={cn("inline-flex items-center", className)}>
      <button
        type="button"
        aria-label={`One night fewer in ${city}`}
        disabled={nights <= 1}
        onClick={() => onChange(nights - 1)}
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
            value={draft ?? nights}
            onFocus={(e) => e.target.select()}
            onChange={(e) => handleType(e.target.value)}
            onBlur={() => setDraft(null)}
            className="h-11 w-12 rounded-lg border-2 border-(--d-ink) bg-transparent text-center"
          />
        ) : (
          nights
        )}{" "}
        {unit}
      </span>
      <button
        type="button"
        aria-label={`One more night in ${city}`}
        disabled={nights >= max}
        onClick={() => onChange(nights + 1)}
        className={button}
      >
        <Plus className="h-4 w-4" />
      </button>
    </span>
  );
}
