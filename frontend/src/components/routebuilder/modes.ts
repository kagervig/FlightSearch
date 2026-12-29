/** What travellers can say they're after, and the starting settings each answer gives them. */

import type { Haul } from "@/lib/routePlan";

export type ModeId = "weekend" | "budget" | "date";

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
    title: "Long weekend",
    description: "Return flights for the next weekend, or any other.",
    sceneCode: "LIS",
    haul: "short", isGrouped: false, budget: null, hasOverland: false,
  },
  {
    id: "budget",
    title: "Adventure on a budget",
    description: "Set an amount. Hop from city to city until it runs out, or fly home with change.",
    sceneCode: "RAK",
    haul: "any", isGrouped: false, budget: 600, hasOverland: true,
  },
  {
    id: "date",
    title: "Inspire me",
    description: "Bring a date. See the lowest fares that day, region by region.",
    sceneCode: "JFK",
    haul: "any", isGrouped: true, budget: null, hasOverland: false,
  },
];
