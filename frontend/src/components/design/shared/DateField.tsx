"use client";

/** Native date input laid invisibly over formatted text, so the date can be set in any type style. */

import { formatDay } from "@/lib/sampleRouting";
import { cn } from "@/lib/utils";

interface DateFieldProps {
  value: string;
  onChange: (date: string) => void;
  className?: string;
}

export function DateField({ value, onChange, className }: DateFieldProps) {
  return (
    <span className={cn("relative inline-block focus-within:outline-3 focus-within:outline-offset-2", className)}>
      <span aria-hidden="true">{formatDay(value, { weekday: "short" })}</span>
      <input
        type="date"
        aria-label="Departure date"
        value={value}
        // Browsers send an empty value when the date is cleared; the trip always needs one
        onChange={(e) => e.target.value && onChange(e.target.value)}
        onClick={(e) => e.currentTarget.showPicker?.()}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
      />
    </span>
  );
}
