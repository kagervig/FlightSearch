"use client";

/** Labelled date field. Shows a friendly date, and the browser's own editor while it has focus. */

import { useId, useState, useSyncExternalStore } from "react";
import { formatDay } from "@/lib/sampleRouting";
import { cn } from "@/lib/utils";

interface DateInputProps {
  label: string;
  value: string;
  onChange: (date: string) => void;
  isLabelHidden?: boolean;
  className?: string;
}

function readToday(): string {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
}

export function DateInput({ label, value, onChange, isLabelHidden, className }: DateInputProps) {
  const id = useId();
  // Pages are built ahead of time, so today is only known in the browser
  const today = useSyncExternalStore(() => () => {}, readToday, () => "");
  // Holds half-typed dates, which would otherwise be searched as the year 0002
  const [draft, setDraft] = useState<string | null>(null);
  const [hasError, setHasError] = useState(false);
  const isOtherYear = today !== "" && value.slice(0, 4) !== today.slice(0, 4);

  function handleChange(next: string) {
    setDraft(next);
    const isValid = next >= today && next !== "";
    if (isValid) {
      setHasError(false);
      onChange(next);
    }
  }

  function handleBlur() {
    setHasError(draft !== null && (draft === "" || draft < today));
    setDraft(null);
  }

  return (
    <div>
      <label htmlFor={id} className={isLabelHidden ? "sr-only" : "mb-1 block font-semibold"}>{label}</label>
      <span
        className={cn(
          "relative flex h-14 min-w-48 items-center rounded-xl border-2 border-(--d-ink) bg-(--d-panel) px-4 text-lg font-semibold whitespace-nowrap",
          className
        )}
      >
        <span aria-hidden="true">
          {formatDay(value, { weekday: "short", ...(isOtherYear && { year: "numeric" }) })}
        </span>
        <input
          id={id}
          type="date"
          value={draft ?? value}
          min={today}
          aria-describedby={hasError ? `${id}-error` : undefined}
          onChange={(e) => handleChange(e.target.value)}
          onClick={(e) => e.currentTarget.showPicker?.()}
          onBlur={handleBlur}
          className="absolute inset-0 h-full w-full cursor-pointer rounded-[10px] bg-(--d-panel) px-3 opacity-0 focus:opacity-100 [[data-night=true]_&]:scheme-dark"
        />
      </span>
      <p id={`${id}-error`} role="status" className="text-sm font-semibold">
        {hasError && "Pick today or a later date."}
      </p>
    </div>
  );
}
