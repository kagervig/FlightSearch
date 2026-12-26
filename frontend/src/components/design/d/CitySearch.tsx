"use client";

/** Labelled type-ahead for choosing a city or airport, with the matches listed under the field. */

import { useEffect, useId, useRef, useState, type Ref } from "react";
import { Search } from "lucide-react";
import { findCities, placeOf } from "@/lib/citySearch";
import { SAMPLE_AIRPORTS, type SampleAirport } from "@/lib/sampleRouting";
import { cn } from "@/lib/utils";

/** Long enough to browse; typing narrows it down further. */
const MAX_LISTED = 40;

interface CitySearchProps {
  label: string;
  placeholder: string;
  exclude: string[];
  onPick: (code: string) => void;
  /** Shown while the field isn't being edited, for fields that hold one city. */
  selectedCity?: string;
  /** Airports to choose from; the multi-city sample list by default. */
  airports?: SampleAirport[];
  /** Why a city that matches can't be picked. */
  explainExcluded?: (airport: SampleAirport) => string;
  disabled?: boolean;
  inputRef?: Ref<HTMLInputElement>;
  className?: string;
}

export function CitySearch({
  label, placeholder, exclude, onPick, selectedCity = "", airports = SAMPLE_AIRPORTS, explainExcluded, disabled, inputRef, className,
}: CitySearchProps) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const { matches: allMatches, excluded } = findCities(query, airports, exclude);
  const matches = allMatches.slice(0, MAX_LISTED);
  let message = "";
  if (isOpen && excluded) message = explainExcluded?.(excluded) ?? `${placeOf(excluded.code)} is already in your trip.`;
  else if (isOpen && matches.length === 0) message = `We don’t have flights to “${query}” yet. Try a city, airport or country.`;
  const active = matches[activeIndex];

  const boxRef = useRef<HTMLDivElement>(null);

  // Typing after a pick or Escape should replace the city shown, not add to it
  useEffect(() => {
    const input = boxRef.current?.querySelector("input");
    if (!isOpen && input === document.activeElement) input?.select();
  }, [isOpen, selectedCity]);

  function close() {
    setIsOpen(false);
    setQuery("");
    setActiveIndex(0);
  }

  function handlePick(code: string) {
    onPick(code);
    close();
  }

  function moveTo(index: number) {
    if (matches.length === 0) return;
    const next = (index + matches.length) % matches.length;
    setActiveIndex(next);
    document.getElementById(`${id}-${matches[next].code}`)?.scrollIntoView({ block: "nearest" });
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") return close();
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Enter") return;
    e.preventDefault();
    if (!isOpen) return setIsOpen(true);
    if (e.key === "Enter") {
      if (active) handlePick(active.code);
      return;
    }
    moveTo(activeIndex + (e.key === "ArrowDown" ? 1 : -1));
  }

  return (
    <div ref={boxRef} className={cn("relative", className)}>
      <label htmlFor={id} className="mb-1 block font-semibold">{label}</label>
      <div className="relative">
        <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2" />
        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-expanded={isOpen && matches.length > 0}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={isOpen && active ? `${id}-${active.code}` : undefined}
          disabled={disabled}
          placeholder={placeholder}
          value={isOpen ? query : selectedCity}
          onFocus={() => setIsOpen(true)}
          onClick={() => setIsOpen(true)}
          onBlur={close}
          onChange={(e) => {
            setIsOpen(true);
            setQuery(e.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={handleKeyDown}
          className="h-14 w-full rounded-xl border-2 border-(--d-ink) bg-(--d-panel) pr-3 pl-12 text-lg font-semibold placeholder:font-normal placeholder:text-(--d-soft) disabled:border-(--d-line)"
        />
      </div>
      {isOpen && matches.length > 0 && (
        <ul
          id={`${id}-list`}
          role="listbox"
          aria-label={label}
          className="absolute z-30 mt-2 max-h-80 w-full min-w-[17rem] overflow-y-auto rounded-xl bg-(--d-panel) py-2 shadow-2xl"
        >
          {matches.map((a, i) => (
            <li
              key={a.code}
              id={`${id}-${a.code}`}
              role="option"
              aria-selected={i === activeIndex}
              // Mousedown would blur the field and close the list before the click lands
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handlePick(a.code)}
              onMouseEnter={() => setActiveIndex(i)}
              className={cn("flex min-h-12 cursor-pointer items-center gap-2 px-4", i === activeIndex && "bg-(--d-mark)")}
            >
              <span className="flex-1"><strong>{placeOf(a.code)}</strong>, {a.country}</span>
              <span className="text-(--d-soft)">{a.airports ? `All ${a.airports.length} airports` : a.code}</span>
            </li>
          ))}
        </ul>
      )}
      <p
        role="status"
        className={cn(message && "absolute z-30 mt-2 w-full min-w-[17rem] rounded-xl bg-(--d-panel) p-4 shadow-2xl")}
      >
        {message}
      </p>
    </div>
  );
}
