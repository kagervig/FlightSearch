"use client";

/** Currency menu for the nav bar. */

import { useId, useRef } from "react";
import { Check, ChevronDown } from "lucide-react";
import { closePopup, Popup } from "@/components/shared/Popup";
import { useCurrency } from "@/hooks/useCurrency";
import { CURRENCIES, setCurrency, type CurrencyCode } from "@/lib/currency";
import { cn } from "@/lib/utils";

const ROWS = 8;

/** Where a key press moves to in the list, or -1. A letter goes to the next currency whose code or name starts with it. */
function nextIndex(key: string, index: number): number {
  const last = CURRENCIES.length - 1;
  const moves: Record<string, number> = {
    ArrowDown: Math.min(index + 1, last),
    ArrowUp: Math.max(index - 1, 0),
    ArrowRight: Math.min(index + ROWS, last),
    ArrowLeft: Math.max(index - ROWS, 0),
    Home: 0,
    End: last,
  };
  if (key in moves) return moves[key];
  if (key.length !== 1) return -1;
  const offset = [...CURRENCIES.slice(index + 1), ...CURRENCIES.slice(0, index + 1)].findIndex(({ code, name }) =>
    [code, name].some((text) => text.toLowerCase().startsWith(key.toLowerCase()))
  );
  return offset < 0 ? -1 : (index + 1 + offset) % CURRENCIES.length;
}

function CurrencyList({ currency, onPick }: { currency: CurrencyCode; onPick: (code: CurrencyCode) => void }) {
  const listRef = useRef<HTMLUListElement>(null);

  function handleKeyDown(e: React.KeyboardEvent, index: number) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onPick(CURRENCIES[index].code);
      return;
    }
    const next = e.metaKey || e.ctrlKey || e.altKey ? -1 : nextIndex(e.key, index);
    if (next < 0) return;
    e.preventDefault();
    (listRef.current?.children[next] as HTMLElement).focus();
  }

  return (
    <>
      <p aria-hidden="true" className="display-type bg-(--d-ground) px-5 py-3 text-xl font-bold">Show prices in</p>
      <ul
        ref={listRef}
        role="listbox"
        aria-label="Currency"
        className="p-2 max-sm:max-h-[60vh] max-sm:overflow-y-auto sm:grid sm:grid-flow-col sm:grid-rows-8 sm:gap-x-1"
      >
        {CURRENCIES.map(({ code, name }, i) => {
          const isPicked = code === currency;
          return (
            <li
              key={code}
              role="option"
              aria-selected={isPicked}
              tabIndex={isPicked ? 0 : -1}
              data-autofocus={isPicked || undefined}
              onClick={() => onPick(code)}
              onKeyDown={(e) => handleKeyDown(e, i)}
              className={cn(
                "flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 whitespace-nowrap focus-visible:-outline-offset-3",
                isPicked ? "bg-(--d-ink) text-(--d-panel) focus-visible:outline-(--d-ground)" : "hover:bg-(--d-mark)"
              )}
            >
              <strong className="w-10">{code}</strong>
              <span className="flex-1 pr-2">{name}</span>
              {isPicked && <Check aria-hidden="true" className="h-5 w-5" />}
            </li>
          );
        })}
      </ul>
    </>
  );
}

export function CurrencySelect() {
  const id = useId();
  const currency = useCurrency();
  return (
    <>
      <button type="button" popoverTarget={id} aria-haspopup="dialog" className="flex min-h-11 items-center gap-1 font-semibold hover:underline">
        <span className="sr-only">Currency: </span>{currency}
        <ChevronDown aria-hidden="true" className="h-4 w-4" />
      </button>
      <Popup id={id} label="Show prices in">
        <CurrencyList
          currency={currency}
          onPick={(code) => {
            setCurrency(code);
            closePopup(id);
          }}
        />
      </Popup>
    </>
  );
}
