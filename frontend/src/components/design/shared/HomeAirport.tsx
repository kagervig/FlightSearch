"use client";

/** The home airport in the nav bar. It is set once here and used by every search. The bar has to be `relative`. */

import { useEffect, useRef, useState } from "react";
import { ChevronDown, House } from "lucide-react";
import { CitySearch } from "@/components/design/d/CitySearch";
import { placeOf } from "@/lib/citySearch";
import { setHomeAirport } from "@/lib/homeAirport";
import { getAirport, listHomes } from "@/lib/sampleRouting";
import { useHomeAirport } from "./useHomeAirport";

export function HomeAirport() {
  const home = useHomeAirport();
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { airports } = getAirport(home);

  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  function close() {
    setIsOpen(false);
    buttonRef.current?.focus();
  }

  return (
    <div
      // On phones the picker spans the nav bar, because the button sits too far right to open below it
      className="sm:relative"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setIsOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && isOpen) close();
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="flex min-h-11 items-center gap-2 text-left hover:underline"
      >
        <House aria-hidden="true" className="h-5 w-5 shrink-0" />
        <span><span className="sr-only">Home airport: </span><strong>{placeOf(home)}</strong></span>
        <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0" />
      </button>
      {isOpen && (
        <div className="absolute inset-x-5 top-full z-40 rounded-2xl border-2 border-(--d-ink) bg-(--d-panel) p-4 shadow-2xl sm:right-auto sm:left-0 sm:w-80">
          <CitySearch
            label="Your home airport"
            placeholder="Type your home city or airport"
            airports={listHomes()}
            exclude={[home]}
            explainExcluded={({ code }) => `${placeOf(code)} is already your home airport.`}
            onPick={(code) => {
              setHomeAirport(code);
              close();
            }}
            selectedCity={placeOf(home)}
            inputRef={inputRef}
          />
          {airports && <p className="mt-3 font-semibold">We’re comparing {airports.length} airports: {airports.join(", ")}.</p>}
          <p className="mt-3">Every search starts and ends here, unless you choose otherwise.</p>
        </div>
      )}
    </div>
  );
}
