"use client";

/** Typed budget. Keeps the last valid amount while the field is empty or half typed. */

import { useId, useState } from "react";
import { currencySymbol } from "@/lib/sampleRouting";
import { cn } from "@/lib/utils";

interface BudgetFieldProps {
  budget: number;
  onChange: (budget: number) => void;
  className?: string;
}

export function BudgetField({ budget, onChange, className }: BudgetFieldProps) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);

  function handleChange(text: string) {
    const digits = text.replace(/\D/g, "");
    setDraft(digits);
    if (Number(digits) > 0) onChange(Number(digits));
  }

  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-semibold">Your budget</label>
      <span className={cn("flex h-12 w-36 items-center rounded-xl border-2 border-(--d-ink) bg-(--d-panel) text-lg font-semibold", className)}>
        <span aria-hidden="true" className="pl-4">{currencySymbol()}</span>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          maxLength={6}
          value={draft ?? budget}
          onChange={(e) => handleChange(e.target.value)}
          onBlur={() => setDraft(null)}
          className="h-full w-full min-w-0 rounded-[10px] bg-transparent pr-3 pl-1"
        />
      </span>
    </div>
  );
}
