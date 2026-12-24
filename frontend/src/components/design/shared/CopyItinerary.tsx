"use client";

/** Copies text, or a trip as plain text, and reports whether it worked. */

import { useState } from "react";
import { toItineraryText, type Trip } from "@/lib/sampleRouting";

const MESSAGE_MS = 2500;

type CopyStatus = "idle" | "copied" | "failed";
const LABELS: Record<CopyStatus, string> = {
  idle: "Copy itinerary",
  copied: "Itinerary copied",
  failed: "Copy blocked by browser",
};

export function CopyItinerary({ trip, className }: { trip: Trip; className?: string }) {
  return <CopyText text={toItineraryText(trip)} className={className} />;
}

interface CopyTextProps {
  text: string;
  className?: string;
  disabled?: boolean;
}

export function CopyText({ text, className, disabled }: CopyTextProps) {
  const [status, setStatus] = useState<CopyStatus>("idle");

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    setTimeout(() => setStatus("idle"), MESSAGE_MS);
  }

  return (
    <button type="button" disabled={disabled} onClick={handleCopy} className={className}>
      <span aria-live="polite">{LABELS[status]}</span>
    </button>
  );
}
