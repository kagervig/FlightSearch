"use client";

/** Plays each tool's animation in turn, sliding on to the next one when it ends. */

import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { FINISHED, nextTurn, placeOf, startOf } from "@/lib/tileTurns";

const SHARE_ON_SCREEN = 0.4;
// A tab left in the background shouldn't skip ahead when it comes back
const MAX_STEP_MS = 100;

/** Pass the same array every time, because a new one starts the animation again. */
export function useCarousel(lengths: number[]) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [isPlaying, setIsPlaying] = useState(true);
  // The first tile is already in place, so it starts at once
  const [{ turn, previous }, setState] = useState({ turn: { tile: 0, ms: 0 }, previous: lengths.length - 1 });
  const stageRef = useRef<HTMLUListElement>(null);
  const isOnScreen = useRef(true);
  const isHeld = useRef(false);
  const isRunning = isPlaying && !prefersReducedMotion;

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      isOnScreen.current = entry.isIntersecting;
    }, { threshold: SHARE_ON_SCREEN });
    if (stageRef.current) observer.observe(stageRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isRunning) return;
    let last: number | undefined;
    let frame = requestAnimationFrame(function tick(now) {
      const elapsed = Math.min(MAX_STEP_MS, now - (last ?? now));
      last = now;
      if (isOnScreen.current) {
        setState((state) => {
          const next = nextTurn(state.turn, elapsed, lengths, isHeld.current);
          return { turn: next, previous: next.tile === state.turn.tile ? state.previous : state.turn.tile };
        });
      }
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [isRunning, lengths]);

  function show(tile: number) {
    setState((state) =>
      tile === state.turn.tile
        ? state
        // Nothing would play it while paused, so it shows its finished picture
        : { turn: isRunning ? startOf(tile) : { tile, ms: lengths[tile] }, previous: state.turn.tile }
    );
  }

  return {
    stageRef,
    canPlay: !prefersReducedMotion,
    isPlaying,
    toggle: () => setIsPlaying((playing) => !playing),
    current: turn.tile,
    show,
    step: (by: number) => show((turn.tile + by + lengths.length) % lengths.length),
    hold(held: boolean) {
      isHeld.current = held;
    },
    placeOf: (tile: number) => placeOf(tile, turn.tile, previous, lengths.length),
    /** Time since a tile started to move. The next one waits at its first frame, so it doesn't jump back as it arrives. */
    clockOf(tile: number) {
      if (prefersReducedMotion) return FINISHED;
      if (tile === turn.tile) return Math.max(0, turn.ms);
      return isPlaying && placeOf(tile, turn.tile, previous, lengths.length) > 0 ? 0 : FINISHED;
    },
    /** From 0 to 1 through the current tile's time. */
    progress: prefersReducedMotion || !isPlaying ? 1 : Math.min(1, Math.max(0, turn.ms) / lengths[turn.tile]),
  };
}
