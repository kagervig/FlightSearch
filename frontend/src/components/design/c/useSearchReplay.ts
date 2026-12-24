"use client";

/** Steps through the orders one at a time, restarting whenever the search changes. */

import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "@/components/design/shared/usePrefersReducedMotion";

const REPLAY_MS = 4200;
const MIN_STEP_MS = 34;
const MAX_STEP_MS = 420;

export function useSearchReplay(searchKey: string, orderCount: number) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const last = orderCount - 1;
  const [run, setRun] = useState({ searchKey, step: 0, isPlaying: true });

  // A new search starts from the first order without waiting for an effect to reset it
  const current = run.searchKey === searchKey ? run : { searchKey, step: 0, isPlaying: true };
  const step = prefersReducedMotion && current.isPlaying ? last : Math.min(current.step, last);
  const isPlaying = current.isPlaying && step < last;

  useEffect(() => {
    if (!isPlaying) return;
    const delay = Math.min(MAX_STEP_MS, Math.max(MIN_STEP_MS, REPLAY_MS / orderCount));
    const timer = setTimeout(() => setRun({ searchKey, step: step + 1, isPlaying: true }), delay);
    return () => clearTimeout(timer);
  }, [searchKey, step, isPlaying, orderCount]);

  return {
    step,
    isPlaying,
    isDone: step === last,
    isScrubbing: !current.isPlaying,
    scrubTo: (next: number) => setRun({ searchKey, step: next, isPlaying: false }),
    replay: () => setRun({ searchKey, step: 0, isPlaying: true }),
    finish: () => setRun({ searchKey, step: last, isPlaying: true }),
  };
}
