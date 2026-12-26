"use client";

/** Stands in for booking until there is somewhere to send the traveller. */

import { useState } from "react";
import { cn } from "@/lib/utils";

const PRIMARY = "min-h-12 rounded-full bg-(--d-action) px-6 font-semibold text-(--d-on-action) hover:opacity-90 disabled:opacity-50";

export function BookNow({ disabled, className }: { disabled?: boolean; className?: string }) {
  const [hasAsked, setHasAsked] = useState(false);
  return (
    <span className={cn("inline-flex flex-wrap items-center gap-y-2", className)}>
      <button type="button" disabled={disabled} onClick={() => setHasAsked(true)} className={PRIMARY}>Book now</button>
      <span role="status" className="font-semibold not-empty:ml-4">{hasAsked && "Flight booking is coming soon."}</span>
    </span>
  );
}
