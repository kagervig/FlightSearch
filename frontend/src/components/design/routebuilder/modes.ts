/** What travellers can say they're after, and the starting settings each answer gives them. */

import type { Haul } from "@/lib/routePlan";

export type ModeId = "weekend" | "budget" | "backpack" | "date";

export interface Mode {
  id: ModeId;
  title: string;
  description: string;
  /** Illustration on the choice card. */
  sceneCode: string;
  haul: Haul;
  isGrouped: boolean;
  /** Null leaves the budget off; it can be switched on in any mode. */
  budget: number | null;
  hasOverland: boolean;
}

export const MODES: Mode[] = [
  {
    id: "weekend",
    title: "A long weekend",
    description: "Set your days. See return flights, both ways priced.",
    sceneCode: "LIS",
    haul: "short", isGrouped: false, budget: null, hasOverland: false,
  },
  {
    id: "budget",
    title: "An adventure on a budget",
    description: "Hop city to city and watch what’s left to spend.",
    sceneCode: "RAK",
    haul: "any", isGrouped: false, budget: 600, hasOverland: false,
  },
  {
    id: "backpack",
    title: "Backpacking, open-ended",
    description: "Short and long hops, overland gaps, no return needed.",
    sceneCode: "BKK",
    haul: "any", isGrouped: false, budget: null, hasOverland: true,
  },
  {
    id: "date",
    title: "Cheap flights on a date",
    description: "The best fares that day, region by region.",
    sceneCode: "JFK",
    haul: "any", isGrouped: true, budget: null, hasOverland: false,
  },
];
