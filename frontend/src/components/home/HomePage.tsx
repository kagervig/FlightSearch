"use client";

/** Shows what each tool does with an example from the traveller's own airport, one moving at a time. */

import { useMemo, useSyncExternalStore } from "react";
import { SCENE_CODES } from "@/components/posters/CityScene";
import { MODES, type ModeId } from "@/components/routebuilder/modes";
import { TEXT_BUTTON } from "@/components/shared/buttonStyles";
import { SiteHeader } from "@/components/site/SiteHeader";
import { useCurrency } from "@/hooks/useCurrency";
import { useLivePassphrase } from "@/hooks/useLivePassphrase";
import { cityOf } from "@/lib/airports";
import { formatMoney } from "@/lib/currency";
import { formatDay, nextFriday, shiftIsoDate, todayIso } from "@/lib/dates";
import { DEFAULT_HOME, getHomeAirport, subscribeToHome } from "@/lib/homeAirport";
import { budgetExample, inspireExample, orderExample, weekendExample } from "@/lib/homeExamples";
import { HOME_INTRO, MULTI_CITY_TITLE } from "@/lib/introductions";
import { MULTI_CITY_PATH, tripTypePath } from "@/lib/paths";
import { DEFAULT_LEAD_DAYS } from "@/lib/trips";
import { BudgetPicture, budgetLength } from "./BudgetPicture";
import { InspirePicture, inspireLength } from "./InspirePicture";
import { cheapestOf, listCities, OrderPicture, orderLength } from "./OrderPicture";
import { ToolTile } from "./ToolTile";
import { useTileTurns } from "./useTileTurns";
import { WEEKEND_LENGTH, WeekendPicture } from "./WeekendPicture";

const modeOf = (id: ModeId) => MODES.find((m) => m.id === id)!;
const BUDGET = modeOf("budget").budget!;

const sumOf = (prices: { price: number }[]) => prices.reduce((sum, { price }) => sum + price, 0);

export function HomePage() {
  const home = useSyncExternalStore(subscribeToHome, getHomeAirport, () => DEFAULT_HOME);
  const isLive = useLivePassphrase() !== null;
  useCurrency();

  const { friday, weekend, budget, inspire, orders, lengths } = useMemo(() => {
    const today = todayIso();
    const date = shiftIsoDate(today, DEFAULT_LEAD_DAYS);
    const friday = nextFriday(today);
    const weekend = weekendExample(home, friday);
    const budget = budgetExample(home, date, BUDGET, SCENE_CODES);
    const inspire = inspireExample(home, date, SCENE_CODES);
    const orders = orderExample(home, date);
    return {
      friday, weekend, budget, inspire, orders,
      lengths: [budgetLength(budget), WEEKEND_LENGTH, inspireLength(inspire), orderLength(orders)],
    };
  }, [home]);
  const { canPlay, isPlaying, toggle, clockOf, pictureRef } = useTileTurns(lengths);
  const best = cheapestOf(orders);

  return (
    <main className="bg-(--d-ground)">
      <div className="mx-auto max-w-[1240px] px-5 pt-4 pb-14 sm:px-8">
        <SiteHeader />
        <div className="my-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <h1 className="display-type max-w-[24ch] text-[clamp(2.25rem,5.2vw,4.1rem)] leading-[1.06] font-bold tracking-tight text-balance">
            {HOME_INTRO.title}
          </h1>
          {canPlay && (
            <button type="button" onClick={toggle} className={`${TEXT_BUTTON} -mx-2`}>
              {isPlaying ? "Pause animations" : "Play animations"}
            </button>
          )}
          {isLive && <p className="w-full font-semibold">The fares on this page are stored ones. Live prices start once you open a tool.</p>}
        </div>
        <ul className="grid gap-5 lg:grid-cols-2">
          <ToolTile
            {...modeOf("budget")}
            action="Start hopping"
            href={tripTypePath("budget")}
            pictureRef={pictureRef(0)}
            example={budget.length === 0 ? "" : `For example, ${[budget[0].from, ...budget.map((f) => f.to)].map(cityOf).join(" to ")} for ${formatMoney(sumOf(budget))}.`}
          >
            {budget.length > 0 && <BudgetPicture flights={budget} budget={BUDGET} clock={clockOf(0)} />}
          </ToolTile>
          <ToolTile
            {...modeOf("weekend")}
            action="See weekends"
            href={tripTypePath("weekend")}
            pictureRef={pictureRef(1)}
            example={weekend.length === 0 ? "" : `For example, ${cityOf(weekend[0].out.to)} on ${formatDay(friday)}, ${formatMoney(weekend[0].price)} return.`}
          >
            <WeekendPicture friday={friday} options={weekend} clock={clockOf(1)} />
          </ToolTile>
          <ToolTile
            {...modeOf("date")}
            action="Show me where"
            href={tripTypePath("date")}
            pictureRef={pictureRef(2)}
            example={`For example, ${inspire.map((f) => `${cityOf(f.to)} for ${formatMoney(f.price)}`).join(", ")}.`}
          >
            <InspirePicture flights={inspire} clock={clockOf(2)} />
          </ToolTile>
          <ToolTile
            title={MULTI_CITY_TITLE}
            description="Name up to five cities. We price every order and pick the best one."
            action="Find the best order"
            href={MULTI_CITY_PATH}
            pictureRef={pictureRef(3)}
            example={`For example, ${listCities(best)} for ${formatMoney(best.price)}, the cheapest of ${orders.length} orders.`}
          >
            <OrderPicture trips={orders} clock={clockOf(3)} />
          </ToolTile>
        </ul>
      </div>
    </main>
  );
}
