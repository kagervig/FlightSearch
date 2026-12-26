"use client";

/** Labelled date field that opens a calendar. */

import { useId, useSyncExternalStore } from "react";
import { CalendarDays } from "lucide-react";
import { formatDay, todayIso } from "@/lib/sampleRouting";
import { cn } from "@/lib/utils";
import { Calendar } from "./Calendar";
import { closePopup, Popup } from "./Popup";

interface DateInputProps {
  label: string;
  value: string;
  onChange: (date: string) => void;
  /** Marks the days away in the calendar, for trips of a known length. */
  nights?: number;
  isLabelHidden?: boolean;
  className?: string;
}

export function DateInput({ label, value, onChange, nights, isLabelHidden, className }: DateInputProps) {
  const id = useId();
  // Pages are built ahead of time, so today is only known in the browser
  const today = useSyncExternalStore(() => () => {}, todayIso, () => "");
  const isOtherYear = today !== "" && value.slice(0, 4) !== today.slice(0, 4);

  return (
    <div>
      <span id={`${id}-label`} className={isLabelHidden ? "sr-only" : "mb-1 block font-semibold"}>{label}</span>
      <button
        type="button"
        popoverTarget={`${id}-calendar`}
        aria-haspopup="dialog"
        aria-labelledby={`${id}-label ${id}-value`}
        className={cn(
          "flex h-14 min-w-48 items-center justify-between gap-3 rounded-xl border-2 border-(--d-ink) bg-(--d-panel) px-4 text-lg font-semibold whitespace-nowrap hover:bg-(--d-mark)",
          className
        )}
      >
        <span id={`${id}-value`}>{formatDay(value, { weekday: "short", ...(isOtherYear && { year: "numeric" }) })}</span>
        <CalendarDays aria-hidden="true" className="h-5 w-5 shrink-0" />
      </button>
      <Popup id={`${id}-calendar`} label={`${label}: choose a date`}>
        <Calendar
          value={value}
          nights={nights}
          onPick={(date) => {
            onChange(date);
            closePopup(`${id}-calendar`);
          }}
        />
      </Popup>
    </div>
  );
}
