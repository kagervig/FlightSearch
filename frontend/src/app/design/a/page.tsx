/** Direction A, "Poster strip": the trip as a panorama of city posters, for leisure planners. */

import { Figtree, Gabarito } from "next/font/google";
import { PosterTrip } from "@/components/design/a/PosterTrip";

const display = Gabarito({ subsets: ["latin"], variable: "--d-display" });
const body = Figtree({ subsets: ["latin"], variable: "--d-body" });

export default function PosterStripPage() {
  return (
    <div className={`design-a ${display.variable} ${body.variable}`}>
      <PosterTrip />
    </div>
  );
}
