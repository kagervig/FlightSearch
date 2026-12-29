"use client";

/** Runs the home page's animations one tile at a time, among the tiles whose pictures are on screen. */

import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { FINISHED, nextTurn, type Turn } from "@/lib/tileTurns";

const SHARE_ON_SCREEN = 0.5;
// A tab left in the background shouldn't skip ahead when it comes back
const MAX_STEP_MS = 100;

/** Pass the same array every time, because a new one starts the animations again. */
export function useTileTurns(lengths: number[]) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [isPlaying, setIsPlaying] = useState(true);
  const [turn, setTurn] = useState<Turn>({ tile: 0, ms: 0 });
  const pictures = useRef<(HTMLElement | null)[]>([]);
  // Taken as seen until the browser says otherwise, so the first tile starts at once
  const isOnScreen = useRef(lengths.map(() => true));
  const isRunning = isPlaying && !prefersReducedMotion;

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          isOnScreen.current[pictures.current.indexOf(target as HTMLElement)] = isIntersecting;
        }
      },
      { threshold: SHARE_ON_SCREEN }
    );
    for (const picture of pictures.current) if (picture) observer.observe(picture);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isRunning) return;
    let last: number | undefined;
    let frame = requestAnimationFrame(function tick(now) {
      const elapsed = Math.min(MAX_STEP_MS, now - (last ?? now));
      last = now;
      setTurn((current) => nextTurn(current, elapsed, lengths, isOnScreen.current));
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [isRunning, lengths]);

  return {
    canPlay: !prefersReducedMotion,
    isPlaying,
    toggle: () => setIsPlaying((playing) => !playing),
    /** Time since a tile's turn began, or past its end while it waits. */
    clockOf: (tile: number) => (!prefersReducedMotion && turn.tile === tile ? turn.ms : FINISHED),
    pictureRef: (tile: number) => (element: HTMLElement | null) => {
      pictures.current[tile] = element;
    },
  };
}
