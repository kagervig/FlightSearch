"use client";

/** Button that opens a searchable city list in a dialog. */

import { useId, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { SAMPLE_AIRPORTS, type SampleAirport } from "@/lib/sampleRouting";

interface CityPickerProps {
  title: string;
  exclude: string[];
  onPick: (code: string) => void;
  /** Short note shown beside a city, keyed by airport code. */
  notes?: Map<string, string>;
  /** Airports to choose from; the multi-city sample list by default. */
  airports?: SampleAirport[];
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}

export function CityPicker({
  title,
  exclude,
  onPick,
  notes,
  airports = SAMPLE_AIRPORTS,
  disabled,
  className,
  children,
}: CityPickerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const titleId = useId();

  const needle = query.trim().toLowerCase();
  const matches = airports.filter(
    (a) =>
      !exclude.includes(a.code) &&
      [a.city, a.code, a.country].some((text) => text.toLowerCase().includes(needle))
  );

  function handlePick(code: string) {
    dialogRef.current?.close();
    onPick(code);
  }

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
        className={className}
      >
        {children}
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={() => setQuery("")}
        // A click on the dialog element itself can only land on its backdrop
        onClick={(e) => e.target === e.currentTarget && dialogRef.current?.close()}
        className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-lg bg-(--d-panel) p-0 text-left text-base font-normal text-(--picker-ink) shadow-2xl [--picker-ink:var(--d-on-panel,var(--d-ink))] backdrop:bg-black/50"
      >
        <div className="flex h-[min(34rem,80vh)] flex-col p-4">
          <div className="flex items-center justify-between">
            <h2 id={titleId} className="design-display text-xl font-bold">{title}</h2>
            <button
              type="button"
              aria-label="Close"
              onClick={() => dialogRef.current?.close()}
              className="-mr-2 flex h-11 w-11 items-center justify-center"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <input
            type="search"
            aria-label="Search cities"
            placeholder="City, country or code"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="my-2 h-12 rounded-md border-2 border-current bg-transparent px-3 text-base placeholder:text-current placeholder:opacity-70"
          />
          <ul className="flex-1 overflow-y-auto">
            {matches.map((a) => (
              <li key={a.code}>
                <button
                  type="button"
                  onClick={() => handlePick(a.code)}
                  className="flex min-h-12 w-full items-center gap-3 px-2 text-left hover:underline"
                >
                  <span className="w-10 font-semibold">{a.code}</span>
                  <span className="flex-1">{a.city}, {a.country}</span>
                  {notes?.has(a.code) && <span className="tabular-nums">{notes.get(a.code)}</span>}
                </button>
              </li>
            ))}
            {matches.length === 0 && (
              <li className="px-2 py-4">No sample city matches “{query}”. Try a country, such as Spain.</li>
            )}
          </ul>
        </div>
      </dialog>
    </>
  );
}
