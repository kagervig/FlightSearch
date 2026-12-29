"use client";

/** Shows what each tool does with an example from the traveller's own airport, one at a time. */

import { useMemo, useSyncExternalStore } from "react";
import { CalendarDays, Lightbulb, Plane, Route } from "lucide-react";
import { SCENE_CODES } from "@/components/posters/CityScene";
import { MODES, type ModeId } from "@/components/routebuilder/modes";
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
import { ToolCarousel, type Tool } from "./ToolCarousel";
import { WEEKEND_LENGTH, WeekendPicture } from "./WeekendPicture";

const modeOf = (id: ModeId) => MODES.find((m) => m.id === id)!;
const detailsOf = (id: ModeId) => ({ title: modeOf(id).title, description: modeOf(id).description });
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
  const best = cheapestOf(orders);

  const tools: Tool[] = [
    {
      ...detailsOf("budget"),
      icon: Plane,
      action: "Start hopping",
      href: tripTypePath("budget"),
      example: budget.length === 0 ? "" : `For example, ${[budget[0].from, ...budget.map((f) => f.to)].map(cityOf).join(" to ")} for ${formatMoney(sumOf(budget))}.`,
      picture: (clock) => budget.length > 0 && <BudgetPicture flights={budget} budget={BUDGET} clock={clock} />,
    },
    {
      ...detailsOf("weekend"),
      icon: CalendarDays,
      action: "See weekends",
      href: tripTypePath("weekend"),
      example: weekend.length === 0 ? "" : `For example, ${cityOf(weekend[0].out.to)} on ${formatDay(friday)}, ${formatMoney(weekend[0].price)} return.`,
      picture: (clock) => <WeekendPicture friday={friday} options={weekend} clock={clock} />,
    },
    {
      ...detailsOf("date"),
      icon: Lightbulb,
      action: "Show me where",
      href: tripTypePath("date"),
      example: `For example, ${inspire.map((f) => `${cityOf(f.to)} for ${formatMoney(f.price)}`).join(", ")}.`,
      picture: (clock) => <InspirePicture flights={inspire} clock={clock} />,
    },
    {
      title: MULTI_CITY_TITLE,
      description: "Name up to five cities. We price every order and pick the best one.",
      icon: Route,
      action: "Find the best order",
      href: MULTI_CITY_PATH,
      example: `For example, ${listCities(best)} for ${formatMoney(best.price)}, the cheapest of ${orders.length} orders.`,
      picture: (clock) => <OrderPicture trips={orders} clock={clock} />,
    },
  ];

  return (
    <main className="bg-(--d-ground) pb-8">
      <div className="mx-auto max-w-[1240px] px-5 pt-4 sm:px-8">
        <SiteHeader />
        <h1 className="display-type my-5 text-center text-[clamp(1.9rem,3.9vw,3rem)] leading-[1.08] font-bold tracking-tight text-balance">
          {HOME_INTRO.title}
        </h1>
        {isLive && <p className="mb-4 text-center font-semibold">The fares on this page are stored ones. Live prices start once you open a tool.</p>}
      </div>
      <ToolCarousel tools={tools} lengths={lengths} />
    </main>
  );
}
