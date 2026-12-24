/** Direction B, "Fare desk": every order side by side in one dense table, for deal hunters. */

import { Sofia_Sans, Sofia_Sans_Condensed } from "next/font/google";
import { FareDesk } from "@/components/design/b/FareDesk";

const display = Sofia_Sans_Condensed({ subsets: ["latin"], variable: "--d-display" });
const body = Sofia_Sans({ subsets: ["latin"], variable: "--d-body" });

export default function FareDeskPage() {
  return (
    <div className={`design-b ${display.variable} ${body.variable}`}>
      <FareDesk />
    </div>
  );
}
