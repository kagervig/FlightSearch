"use client";

/** Stands in for booking until there is somewhere to send the traveller. */

import { useState } from "react";
import { cn } from "@/lib/utils";
import { PRIMARY } from "./buttonStyles";

export function BookNow({ disabled, className }: { disabled?: boolean; className?: string }) {
  const [hasAsked, setHasAsked] = useState(false);
  return (
    <span className={cn("inline-flex flex-wrap items-center gap-y-2", className)}>
      <button type="button" disabled={disabled} onClick={() => setHasAsked(true)} className={PRIMARY}>Book now</button>
      <span role="status" className="font-semibold not-empty:ml-4">{hasAsked && "Flight booking is coming soon."}</span>
    </span>
  );
}
