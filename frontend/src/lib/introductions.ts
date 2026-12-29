/** What each screen says it does. Shared with the loading screen, so the words are there before the flights are. */

export interface Introduction {
  title: string;
  description: string;
}

export const MULTI_CITY_TITLE = "Multi-city trip";

export const HOME_INTRO: Introduction = {
  title: "Long weekends, long routes, or no plan at all",
  description: "Find a weekend away, hop between cities on a budget, see the cheapest places to fly, or put your cities in the best order.",
};

export const MULTI_CITY_INTRO: Introduction = {
  title: "Pick your cities. We’ll find the best order.",
  description: "Choose up to five cities, and we’ll check every order to find the cheapest or quickest trip from home and back.",
};

export const ROUTE_BUILDER_INTRO: Introduction = {
  title: "Build a trip from the cheapest flights",
  description: "Pick a flight, say how long you’ll stay, then fly on to another city or home.",
};
