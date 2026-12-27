"use client";

/** The day and night setting: remembers it for the visit, tells the illustrations, and draws its button. */

import { createContext, useContext, useState } from "react";
import { Moon, Sun } from "lucide-react";

const NightContext = createContext({ isNight: false, toggle: () => {} });

export function useIsNight(): boolean {
  return useContext(NightContext).isNight;
}

export function NightModeProvider({ children }: { children: React.ReactNode }) {
  const [isNight, setIsNight] = useState(false);
  return (
    <NightContext.Provider value={{ isNight, toggle: () => setIsNight((night) => !night) }}>
      <div data-night={isNight}>{children}</div>
    </NightContext.Provider>
  );
}

export function NightModeButton() {
  const { isNight, toggle } = useContext(NightContext);
  const Icon = isNight ? Sun : Moon;
  return (
    <button type="button" aria-label={isNight ? "Day" : "Night"} onClick={toggle} className="flex h-11 w-11 items-center justify-center">
      <Icon aria-hidden="true" className="h-5 w-5" />
    </button>
  );
}
