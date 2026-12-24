/** Wraps the three redesign prototypes with a switcher bar. Not indexed; sample data only. */

import type { Metadata } from "next";
import { DesignShell } from "@/components/design/shared/DesignShell";
import "./design.css";

export const metadata: Metadata = {
  title: "CityHopper redesigns",
  robots: { index: false, follow: false },
};

export default function DesignLayout({ children }: { children: React.ReactNode }) {
  return <DesignShell>{children}</DesignShell>;
}
