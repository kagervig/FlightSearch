/** Poster review: approve each illustration or send it back for a redesign. Local only. */

import type { Metadata } from "next";
import { Figtree, Gabarito } from "next/font/google";
import { notFound } from "next/navigation";
import { PosterReview } from "@/components/design/review/PosterReview";
import { DECISIONS_FILE, IS_REVIEW_AVAILABLE, readDecisions } from "@/lib/posterDecisions";

const display = Gabarito({ subsets: ["latin"], variable: "--d-display" });
const body = Figtree({ subsets: ["latin"], variable: "--d-body" });

export const metadata: Metadata = { title: "Review posters | CityHopper" };

export default function PosterReviewPage() {
  if (!IS_REVIEW_AVAILABLE) notFound();
  return (
    <div className={`design-d ${display.variable} ${body.variable}`}>
      <PosterReview savedDecisions={readDecisions(DECISIONS_FILE)} />
    </div>
  );
}
