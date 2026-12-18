/**
 * Blocking panel shown after the user selects a flight.
 * Prompts for the number of nights before onward flights are displayed.
 */

"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { MapPin } from "lucide-react";

interface PendingStayPickerProps {
  cityName: string;
  onConfirm: (nights: number) => void;
}

export function PendingStayPicker({ cityName, onConfirm }: PendingStayPickerProps) {
  const [nights, setNights] = useState(3);

  return (
    <motion.div
      className="flex flex-col items-center justify-center gap-6 p-8 text-center"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      <MapPin className="w-10 h-10" style={{ color: "var(--primary)" }} />

      <div className="flex flex-col gap-1">
        <p className="text-base font-semibold" style={{ color: "var(--foreground)" }}>
          You&apos;ve arrived in {cityName}
        </p>
        <p className="text-sm" style={{ color: "var(--muted-foreground)" }}>
          How many nights are you staying?
        </p>
      </div>

      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => setNights((n) => Math.max(1, n - 1))}
          className="w-10 h-10 rounded-lg border flex items-center justify-center text-lg transition-colors hover:border-primary"
          style={{ borderColor: "var(--border)", color: "var(--muted-foreground)" }}
          aria-label="Decrease nights"
        >
          −
        </button>

        <span
          className="text-2xl font-bold w-28 text-center"
          style={{ color: "var(--primary)" }}
        >
          {nights} {nights !== 1 ? "nights" : "night"}
        </span>

        <button
          type="button"
          onClick={() => setNights((n) => Math.min(21, n + 1))}
          className="w-10 h-10 rounded-lg border flex items-center justify-center text-lg transition-colors hover:border-primary"
          style={{ borderColor: "var(--border)", color: "var(--muted-foreground)" }}
          aria-label="Increase nights"
        >
          +
        </button>
      </div>

      <button
        type="button"
        onClick={() => onConfirm(nights)}
        className="w-full h-12 rounded-xl border text-sm font-medium transition-colors hover:bg-primary/10"
        style={{ borderColor: "var(--primary)", color: "var(--primary)" }}
      >
        Show onward flights →
      </button>
    </motion.div>
  );
}
