"use client";

/** Shows one poster at a time, to approve or send back for a redesign from the keyboard. */

import { useEffect, useState } from "react";
import { CityScene, SCENE_CODES } from "@/components/design/a/CityScene";
import { usePosterDecisions } from "@/components/design/review/usePosterDecisions";
import { listReviewItems, type PosterDecisions, type ReviewItem, type ReviewStatus } from "@/lib/posterReview";
import reviewAirports from "@/lib/reviewAirports.json";
import { cn } from "@/lib/utils";

type Filter = "undecided" | ReviewStatus | "all";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "undecided", label: "To review" },
  { value: "redesign", label: "Redesign" },
  { value: "approved", label: "Approved" },
  { value: "all", label: "All" },
];

const STATUS_LABELS: Record<ReviewStatus, string> = { approved: "Approved", redesign: "Marked for redesign" };

const AIRPORTS_SHOWN = 8;

const ITEMS = listReviewItems(SCENE_CODES, reviewAirports);

const ACTION = "flex h-14 items-center justify-center gap-3 rounded-xl border-2 px-5 text-lg font-semibold";
const QUIET_ACTION = "flex h-11 items-center gap-2 rounded-lg px-2 font-medium hover:bg-[var(--d-line)] disabled:opacity-40";

function filterItems(filter: Filter, decisions: PosterDecisions): ReviewItem[] {
  if (filter === "all") return ITEMS;
  return ITEMS.filter(({ scene }) => (decisions[scene]?.status ?? "undecided") === filter);
}

function describeAirports(airports: ReviewItem["airports"]): string {
  if (airports.length === 0) return "No airport uses this one yet";
  const shown = airports.slice(0, AIRPORTS_SHOWN).map(({ code, city }) => `${city} (${code})`).join(", ");
  const hiddenCount = airports.length - AIRPORTS_SHOWN;
  return hiddenCount > 0 ? `${shown} and ${hiddenCount} more` : shown;
}

function Key({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="min-w-7 rounded border border-current px-1.5 text-center text-sm leading-6 [font-family:inherit]">
      {children}
    </kbd>
  );
}

export function PosterReview({ savedDecisions }: { savedDecisions: PosterDecisions }) {
  const { decisions, unsavedCount, decide, retryUnsaved } = usePosterDecisions(savedDecisions);
  // The list is fixed when a filter is chosen, so going back finds the posters just decided
  const [{ filter, items }, setList] = useState(() => ({
    filter: "undecided" as Filter,
    items: filterItems("undecided", savedDecisions),
  }));
  const [index, setIndex] = useState(0);
  const [isWritingNote, setIsWritingNote] = useState(false);

  const item: ReviewItem | undefined = items[index];
  const decision = item && decisions[item.scene];

  function move(step: number) {
    setIsWritingNote(false);
    setIndex((current) => Math.min(Math.max(current + step, 0), items.length));
  }

  function choose(status: ReviewStatus, note = decision?.note ?? "") {
    if (!item) return;
    decide(item.scene, { status, note });
    move(1);
  }

  function showFilter(value: Filter) {
    setList({ filter: value, items: filterItems(value, decisions) });
    setIndex(0);
    setIsWritingNote(false);
  }

  useEffect(() => {
    const actions: Record<string, () => void> = {
      y: () => choose("approved"),
      n: () => choose("redesign"),
      c: () => setIsWritingNote(item !== undefined),
      arrowleft: () => move(-1),
      arrowright: () => move(1),
    };

    function handleKeyDown(event: KeyboardEvent) {
      const isShortcut = event.metaKey || event.ctrlKey || event.altKey;
      if (isShortcut || event.repeat || event.target instanceof HTMLTextAreaElement) return;
      const action = actions[event.key.toLowerCase()];
      if (!action) return;
      event.preventDefault();
      action();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  function handleNoteKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Escape") setIsWritingNote(false);
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      choose("redesign", event.currentTarget.value.trim());
    }
  }

  return (
    <main className="flex min-h-[calc(100dvh-3rem)] flex-col bg-[var(--d-panel)] text-[var(--d-ink)] [font-family:var(--d-body)]">
      <header className="flex flex-wrap items-center gap-x-6 gap-y-1 border-b border-[var(--d-line)] px-4 py-2 sm:px-6">
        <h1 className="text-xl font-bold [font-family:var(--d-display)]">Review posters</h1>
        <div role="group" aria-label="Show" className="flex flex-wrap gap-1">
          {FILTERS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => showFilter(value)}
              className={cn(
                "h-11 rounded-lg px-3 font-medium",
                filter === value ? "bg-[var(--d-ink)] text-[var(--d-panel)]" : "hover:bg-[var(--d-line)]"
              )}
            >
              {label} <span className="tabular-nums">{filterItems(value, decisions).length}</span>
            </button>
          ))}
        </div>
        {unsavedCount > 0 && (
          <p role="alert" className="font-medium text-[var(--d-action)]">
            {unsavedCount} not saved. Check the dev server is running, then{" "}
            <button type="button" onClick={retryUnsaved} className="underline">try again</button>.
          </p>
        )}
      </header>

      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-6 p-4 md:flex-row md:gap-12 md:p-6">
        {item ? (
          <div className="relative aspect-[3/4] h-[48dvh] shrink-0 overflow-hidden rounded-2xl md:h-[min(calc(100dvh-10rem),50rem)] md:max-w-[55%]">
            <CityScene code={item.scene} className="absolute inset-0" />
          </div>
        ) : null}

        <div className="w-full max-w-sm">
          {item ? (
            <>
              <div aria-live="polite">
                <p className="tabular-nums text-[var(--d-soft)]">{index + 1} of {items.length}</p>
                <h2 className="mt-1 text-4xl font-bold leading-tight [font-family:var(--d-display)]">{item.title}</h2>
                <p className="text-xl font-medium">{item.country}</p>
                <p className="mt-3 text-[var(--d-soft)]">{describeAirports(item.airports)}</p>
                {decision && (
                  <p className="mt-3 font-semibold">
                    {STATUS_LABELS[decision.status]}
                    {decision.note && <span className="font-normal">: {decision.note}</span>}
                  </p>
                )}
              </div>

              {isWritingNote ? (
                <div className="mt-6">
                  <label htmlFor="poster-note" className="font-semibold">What should change?</label>
                  <textarea
                    id="poster-note"
                    autoFocus
                    rows={3}
                    defaultValue={decision?.note}
                    onKeyDown={handleNoteKeyDown}
                    className="mt-2 w-full rounded-lg border-2 border-[var(--d-line)] bg-transparent p-3"
                  />
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-[var(--d-soft)]">
                    <Key>Enter</Key> redesign and go on <Key>Esc</Key> cancel
                  </p>
                </div>
              ) : (
                <>
                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => choose("approved")}
                      className={cn(ACTION, "border-[var(--d-ink)] bg-[var(--d-ink)] text-[var(--d-panel)]")}
                    >
                      <Key>Y</Key> Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => choose("redesign")}
                      className={cn(ACTION, "border-[var(--d-action)] text-[var(--d-action)]")}
                    >
                      <Key>N</Key> Redesign
                    </button>
                  </div>
                  <button type="button" onClick={() => setIsWritingNote(true)} className={cn(QUIET_ACTION, "-ml-2 mt-3")}>
                    <Key>C</Key> Redesign with a comment
                  </button>
                </>
              )}
            </>
          ) : (
            <div aria-live="polite">
              <h2 className="text-4xl font-bold [font-family:var(--d-display)]">
                {items.length === 0 ? "Nothing here" : "That’s the last one"}
              </h2>
              <p className="mt-3 text-lg">
                {filterItems("approved", decisions).length} approved, {filterItems("redesign", decisions).length} to
                redesign, {filterItems("undecided", decisions).length} still to review.
              </p>
            </div>
          )}

          {items.length > 0 && (
            <div className="-ml-2 mt-3 flex gap-2">
              <button type="button" disabled={index === 0} onClick={() => move(-1)} className={QUIET_ACTION}>
                <Key>←</Key> Back
              </button>
              <button type="button" disabled={!item} onClick={() => move(1)} className={QUIET_ACTION}>
                <Key>→</Key> Skip
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
