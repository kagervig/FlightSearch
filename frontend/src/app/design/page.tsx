/** Sends /design to the first prototype; the switcher bar links to the others. */

import { redirect } from "next/navigation";

export default function DesignIndexPage() {
  redirect("/design/a");
}
