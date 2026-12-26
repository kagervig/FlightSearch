"use client";

/** Holds the poster decisions on screen and saves each change. */

import { useState } from "react";
import type { PosterDecision, PosterDecisions } from "@/lib/posterReview";

export function usePosterDecisions(savedDecisions: PosterDecisions) {
  const [decisions, setDecisions] = useState(savedDecisions);
  const [unsavedScenes, setUnsavedScenes] = useState<ReadonlySet<string>>(new Set());

  async function save(scene: string, decision: PosterDecision) {
    const isSaved = await fetch("/api/poster-review", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scene, decision }),
    }).then((response) => response.ok, () => false);
    setUnsavedScenes((scenes) => {
      const others = new Set(scenes);
      others.delete(scene);
      return isSaved ? others : others.add(scene);
    });
  }

  function decide(scene: string, decision: PosterDecision) {
    setDecisions((current) => ({ ...current, [scene]: decision }));
    save(scene, decision);
  }

  function retryUnsaved() {
    unsavedScenes.forEach((scene) => save(scene, decisions[scene]));
  }

  return { decisions, unsavedCount: unsavedScenes.size, decide, retryUnsaved };
}
