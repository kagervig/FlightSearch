/** Direction D, "Poster search": A's posters with a plain search form and C's order-by-order check. */

import { Figtree, Gabarito } from "next/font/google";
import { PosterSearch } from "@/components/design/d/PosterSearch";

const display = Gabarito({ subsets: ["latin"], variable: "--d-display" });
const body = Figtree({ subsets: ["latin"], variable: "--d-body" });

export default function PosterSearchPage() {
  return (
    <div className={`design-d ${display.variable} ${body.variable}`}>
      <PosterSearch />
    </div>
  );
}
