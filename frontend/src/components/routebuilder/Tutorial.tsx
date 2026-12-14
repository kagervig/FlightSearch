"use client";

/**
 * Five-step onboarding overlay for first-time users.
 * Steps 1–2 are full-screen modals with a blocking backdrop.
 * Steps 3–5 are positioned tooltips that appear alongside the live UI.
 * Completion is persisted to localStorage under "cityhopper_tutorial_done".
 */

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Compass, Home, RotateCcw, ArrowLeft } from "lucide-react";
import { AirportAutocomplete } from "@/components/AirportAutocomplete";

const TUTORIAL_DONE_KEY = "cityhopper_tutorial_done";

interface TutorialProps {
  /** Set by parent after step 1 completes; displayed in step 5. */
  homeCode?: string;
  /**
   * Incremented by parent each time the user picks a flight.
   * Tutorial uses this to know when to advance from step 2.
   */
  flightPickCount: number;
  /** Called when the user submits their home airport and start date in step 1. */
  onComplete: (homeCode: string, startDate: string, homeCity: string) => void;
  /** Called when the tutorial is dismissed (step 5 or skip). Saves to localStorage. */
  onDismiss: () => void;
  /** When true, dismiss immediately after step 1 — the user already knows the UI. */
  skipTour?: boolean;
}

type Step = 1 | 2 | 3 | 4 | 5;

export function Tutorial({ homeCode, flightPickCount, onComplete, onDismiss, skipTour }: TutorialProps) {
  const [step, setStep] = useState<Step>(1);
  const [pendingHomeCode, setPendingHomeCode] = useState("");
  const [pendingHomeCity, setPendingHomeCity] = useState("");
  const [startDate, setStartDate] = useState(
    () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );

  // Advance from step 2 to step 3 when the parent reports a flight was picked
  useEffect(() => {
    if (step === 2 && flightPickCount > 0) {
      setStep(3);
    }
  }, [flightPickCount, step]);

  function handleStep1Submit() {
    if (!pendingHomeCode) return;
    onComplete(pendingHomeCode, startDate, pendingHomeCity);
    if (skipTour) {
      handleDismiss();
    } else {
      setStep(2);
    }
  }

  function handleDismiss() {
    localStorage.setItem(TUTORIAL_DONE_KEY, "1");
    onDismiss();
  }

  // Only step 1 uses a full-screen backdrop; step 2 must leave the flight list clickable
  const isModal = step === 1;

  return (
    <div className="fixed inset-0 z-50 pointer-events-none">
      {/* Backdrop — only active during modal steps */}
      <AnimatePresence>
        {isModal && (
          <motion.div
            key="backdrop"
            className="absolute inset-0 pointer-events-auto"
            style={{ background: "rgba(0,0,0,0.72)", backdropFilter: "blur(4px)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          />
        )}
      </AnimatePresence>

      {/* Step 1 — Welcome + home airport setup */}
      <AnimatePresence>
        {step === 1 && (
          <motion.div
            key="step1"
            className="absolute inset-0 flex items-center justify-center p-6 pointer-events-none"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.2 }}
          >
            <div
              className="w-full max-w-md rounded-2xl p-7 shadow-2xl pointer-events-auto space-y-6"
              style={{ background: "var(--card)", border: "1px solid var(--border)" }}
            >
              <div className="text-center">
                <div
                  className="w-12 h-12 mx-auto rounded-2xl flex items-center justify-center mb-4"
                  style={{ background: "var(--primary)/15", border: "1px solid var(--primary)/30", color: "var(--primary)" }}
                >
                  <Compass className="w-6 h-6" style={{ color: "var(--primary)" }} />
                </div>
                <h2 className="text-xl font-bold text-foreground">CityHopper</h2>
                <p className="text-sm text-muted leading-relaxed mt-2">
                  Turn the cheapest flights into your next multi-city adventure — no guesswork, no 20-tab spreadsheets.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                    Start by entering your home airport
                  </label>
                  <AirportAutocomplete
                    value=""
                    onChange={(code, city) => {
                      if (city) { setPendingHomeCode(code); setPendingHomeCity(city); }
                      else { setPendingHomeCode(""); setPendingHomeCity(""); }
                    }}
                    placeholder="Search airports…"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                    When do you want to travel?
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border text-sm bg-card text-foreground"
                    style={{ borderColor: "var(--border)" }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleStep1Submit}
                disabled={!pendingHomeCode}
                className="w-full h-12 rounded-xl text-sm font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  background: pendingHomeCode ? "var(--primary)" : undefined,
                  color: pendingHomeCode ? "white" : "var(--muted-foreground)",
                  border: pendingHomeCode ? "none" : "1px solid var(--border)",
                }}
              >
                Find my first flights →
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Step 2 — Pick first destination tooltip (no backdrop, flight list must stay clickable) */}
      <AnimatePresence>
        {step === 2 && (
          <motion.div
            key="step2"
            className="absolute top-20 right-6 w-72 pointer-events-auto"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 12 }}
            transition={{ duration: 0.2 }}
          >
            <div
              className="rounded-2xl shadow-2xl p-5 space-y-3"
              style={{ background: "var(--card)", border: "1px solid var(--border)" }}
            >
              <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--primary)" }}>
                Step 1 of 2
              </div>
              <p className="text-sm font-semibold text-foreground">Pick your first destination</p>
              <p className="text-xs text-muted">
                Cheapest flights from{" "}
                <span className="font-mono font-semibold text-foreground">{homeCode}</span>{" "}
                are in the left panel. Hover a flight to preview it on the map, then click to select.
              </p>
              <button
                type="button"
                onClick={handleDismiss}
                className="text-xs text-muted hover:text-foreground transition-colors"
              >
                Skip tutorial
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Step 3 — Stay days tooltip + undo pointer */}
      <AnimatePresence>
        {step === 3 && (
          <>
            {/* Undo pointer — anchored beside the sidebar's itinerary header */}
            <motion.div
              key="step3-undo"
              className="absolute pointer-events-none"
              style={{ top: "218px", left: "390px" }}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.25, delay: 0.1 }}
            >
              <div
                className="flex items-center gap-2 px-3 py-2 rounded-xl shadow-lg text-xs font-medium whitespace-nowrap"
                style={{ background: "var(--card)", border: "1px solid var(--border)", color: "var(--muted-foreground)" }}
              >
                <RotateCcw className="w-3 h-3 shrink-0" style={{ color: "var(--primary)" }} />
                Changed your mind? Hit <strong className="text-foreground ml-0.5">Undo</strong>
                <span className="text-base leading-none" style={{ color: "var(--primary)" }}>←</span>
              </div>
            </motion.div>

            {/* Stay days tooltip */}
            <motion.div
              key="step3"
              className="absolute top-20 right-6 w-72 pointer-events-auto"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              transition={{ duration: 0.2 }}
            >
              <div
                className="rounded-2xl shadow-2xl p-5 space-y-3"
                style={{ background: "var(--card)", border: "1px solid var(--border)" }}
              >
                <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--primary)" }}>
                  Step 2 of 2
                </div>
                <p className="text-sm font-semibold text-foreground">How long are you staying?</p>
                <p className="text-xs text-muted">
                  Use the + / − stepper to pick your nights, then hit{" "}
                  <strong className="text-foreground">Show onward flights</strong> to continue.
                </p>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="w-full h-9 rounded-xl text-sm font-semibold transition-colors"
                  style={{ background: "var(--primary)", color: "white" }}
                >
                  Got it →
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Step 4 — Undo / Reset tooltip */}
      <AnimatePresence>
        {step === 4 && (
          <motion.div
            key="step4"
            className="absolute top-32 left-1/2 -translate-x-1/2 w-72 pointer-events-auto"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <div
              className="rounded-2xl shadow-2xl p-5 space-y-3"
              style={{ background: "var(--card)", border: "1px solid var(--border)" }}
            >
              <div className="flex items-start gap-2">
                <RotateCcw className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--primary)" }} />
                <div>
                  <p className="text-sm font-semibold text-foreground">Changed your mind?</p>
                  <p className="text-xs text-muted mt-1">
                    Hit <strong className="text-foreground">Undo</strong> in the itinerary to remove the last flight, or{" "}
                    <strong className="text-foreground">Reset</strong> to start fresh.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setStep(5)}
                className="w-full h-9 rounded-xl text-sm font-semibold transition-colors"
                style={{ background: "var(--primary)", color: "white" }}
              >
                Got it →
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Step 5 — Fly home tooltip */}
      <AnimatePresence>
        {step === 5 && (
          <motion.div
            key="step5"
            className="absolute bottom-28 left-6 w-72 pointer-events-auto"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
          >
            <div
              className="rounded-2xl shadow-2xl p-5 space-y-3"
              style={{ background: "var(--card)", border: "1px solid color-mix(in srgb, var(--primary) 40%, transparent)" }}
            >
              <div className="flex items-start gap-2">
                <Home className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--primary)" }} />
                <div>
                  <p className="text-sm font-semibold text-foreground">Ready to head home?</p>
                  <p className="text-xs text-muted mt-1">
                    When you're done exploring, click <strong className="text-foreground">Fly home</strong>
                    {homeCode ? (
                      <> to see return flights to <span className="font-mono font-semibold text-foreground">{homeCode}</span>.</>
                    ) : "."}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleDismiss}
                className="w-full h-9 rounded-xl text-sm font-semibold transition-colors"
                style={{ background: "var(--primary)", color: "white" }}
              >
                Let's explore!
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Returns true if the tutorial has already been completed. */
export function isTutorialDone(): boolean {
  if (typeof window === "undefined") return true;
  return !!localStorage.getItem(TUTORIAL_DONE_KEY);
}
