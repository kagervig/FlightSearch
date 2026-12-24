/** Direction C, "Every order": the route search itself as the hero, for people judging the project. */

import { Anybody, Instrument_Sans } from "next/font/google";
import { EveryOrder } from "@/components/design/c/EveryOrder";

const display = Anybody({ subsets: ["latin"], variable: "--d-display", axes: ["wdth"] });
const body = Instrument_Sans({ subsets: ["latin"], variable: "--d-body" });

export default function EveryOrderPage() {
  return (
    <div className={`design-c ${display.variable} ${body.variable}`}>
      <EveryOrder />
    </div>
  );
}
