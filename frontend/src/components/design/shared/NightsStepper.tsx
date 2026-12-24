/** Minus and plus buttons around a stop's number of nights. */

import { Minus, Plus } from "lucide-react";
import { MAX_NIGHTS, cityOf, type Stop } from "@/lib/sampleRouting";
import { cn } from "@/lib/utils";

interface NightsStepperProps {
  stop: Stop;
  onChange: (nights: number) => void;
  className?: string;
  buttonClassName?: string;
}

export function NightsStepper({ stop, onChange, className, buttonClassName }: NightsStepperProps) {
  const city = cityOf(stop.code);
  const button = cn("flex h-11 w-9 shrink-0 items-center justify-center disabled:opacity-40", buttonClassName);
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
      <span className="whitespace-nowrap text-center tabular-nums">
        {stop.nights} {stop.nights === 1 ? "night" : "nights"}
      </span>
      <button
        type="button"
        aria-label={`One more night in ${city}`}
        disabled={stop.nights >= MAX_NIGHTS}
        onClick={() => onChange(stop.nights + 1)}
        className={button}
      >
        <Plus className="h-4 w-4" />
      </button>
    </span>
  );
}
