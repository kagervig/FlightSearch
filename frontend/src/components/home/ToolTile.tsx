/** One tool on the home page: a picture of it at work, what it does, and the way in. All of it can be clicked. */

import Link from "next/link";
import { PRIMARY } from "@/components/shared/buttonStyles";
import { cn } from "@/lib/utils";

interface ToolTileProps {
  title: string;
  description: string;
  action: string;
  href: string;
  /** What the picture shows, for travellers who can't see it. */
  example: string;
  children: React.ReactNode;
}

export function ToolTile({ title, description, action, href, example, children }: ToolTileProps) {
  return (
    <div className="relative flex h-full min-w-0 flex-col overflow-hidden rounded-[22px] bg-(--d-panel) focus-within:outline-3 focus-within:outline-(--d-hover) hover:outline-3 hover:outline-(--d-hover)">
      <div aria-hidden="true" className="@container flex min-h-0 flex-1 flex-col">{children}</div>
      <div className="flex flex-wrap items-end gap-x-4 gap-y-3 px-6 pt-4 pb-5">
        <div className="min-w-0 flex-1 basis-64">
          <h2 className="display-type text-[1.8rem] leading-tight font-bold">{title}</h2>
          <p className="mt-1">{description}</p>
          <p className="sr-only">{example}</p>
        </div>
        {/* Stretched over the tile, so a click anywhere on it follows the link */}
        <Link href={href} className={cn(PRIMARY, "flex items-center font-bold after:absolute after:inset-0 focus-visible:outline-none")}>
          {action}
        </Link>
      </div>
    </div>
  );
}
