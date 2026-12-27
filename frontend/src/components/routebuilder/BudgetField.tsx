"use client";

/** Budget typed in the traveller's currency and kept in US dollars, like the fares. Keeps the last valid amount while the field is empty or half typed. */

import { useId, useState } from "react";
import { currencySymbol, fromUsd, toUsd } from "@/lib/currency";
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
    if (Number(digits) > 0) onChange(toUsd(Number(digits)));
  }

  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-semibold">Your budget</label>
      <span className={cn("flex h-12 w-40 items-center focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-(--d-ink) rounded-xl border-2 border-(--d-ink) bg-(--d-panel) text-lg font-semibold", className)}>
        <span aria-hidden="true" className="pl-4">{currencySymbol()}</span>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          maxLength={8}
          value={draft ?? Math.round(fromUsd(budget))}
          onChange={(e) => handleChange(e.target.value)}
          onBlur={() => setDraft(null)}
          className="h-full w-full min-w-0 bg-transparent pr-3 pl-1 outline-none!"
        />
      </span>
    </div>
  );
}
