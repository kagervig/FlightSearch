"use client";

/** The tools side by side, one in the middle at a time, with a button for each underneath. */

import { useRef } from "react";
import type { LucideIcon } from "lucide-react";
import { TEXT_BUTTON } from "@/components/shared/buttonStyles";
import { cn } from "@/lib/utils";
import { ToolTile } from "./ToolTile";
import { useCarousel } from "./useCarousel";

export interface Tool extends Omit<React.ComponentProps<typeof ToolTile>, "children"> {
  icon: LucideIcon;
  picture: (clock: number) => React.ReactNode;
}

const SWIPE_PX = 40;
// Leaves room for the buttons underneath on a laptop, and for the edges of the tiles either side
const TILE_WIDTH = "w-[min(40rem,100vw-4rem,max(28rem,(100svh-30rem)*1.78))]";

/** `lengths` is how long each tool's animation takes, in an array that stays the same between renders. */
export function ToolCarousel({ tools, lengths }: { tools: Tool[]; lengths: number[] }) {
  const { stageRef, canPlay, isPlaying, toggle, current, show, step, hold, placeOf, clockOf, progress } = useCarousel(lengths);
  const touchX = useRef<number | null>(null);

  function handleTouchEnd(e: React.TouchEvent) {
    const moved = e.changedTouches[0].clientX - (touchX.current ?? e.changedTouches[0].clientX);
    touchX.current = null;
    if (Math.abs(moved) > SWIPE_PX) step(moved < 0 ? 1 : -1);
  }

  return (
    <div className="flex flex-col items-center">
      <ul
        ref={stageRef}
        onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
        onTouchEnd={handleTouchEnd}
        onPointerEnter={(e) => hold(e.pointerType === "mouse")}
        onPointerLeave={() => hold(false)}
        onFocus={() => hold(true)}
        onBlur={() => hold(false)}
        className="grid w-full touch-pan-y justify-items-center overflow-x-clip py-1"
      >
        {tools.map(({ title, description, action, href, example, picture }, i) => {
          const place = placeOf(i);
          return (
            <li
              key={title}
              className={cn(
                "relative col-start-1 row-start-1",
                TILE_WIDTH,
                // The tile furthest away moves from one side to the other, which nobody should see
                place === 2 ? "invisible" : "transition-transform duration-600 ease-[cubic-bezier(.3,.7,.2,1)] motion-reduce:transition-none"
              )}
              style={{ transform: `translateX(calc(${place} * (100% + 1.5rem)))` }}
            >
              <div inert={place !== 0} className={cn("h-full transition-opacity duration-600", place !== 0 && "opacity-60")}>
                <ToolTile title={title} description={description} action={action} href={href} example={example}>
                  {picture(clockOf(i))}
                </ToolTile>
              </div>
              {/* For the mouse only. The buttons underneath do the same for everyone */}
              {place !== 0 && <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => show(i)} className="absolute inset-0" />}
            </li>
          );
        })}
      </ul>

      <ul aria-label="Tools" className={cn("mt-4 grid grid-cols-4 gap-2 sm:gap-3", TILE_WIDTH)}>
        {tools.map(({ title, icon: Icon }, i) => {
          const isCurrent = i === current;
          return (
            <li key={title} className="flex min-w-0">
              <button
                type="button"
                aria-current={isCurrent}
                onClick={() => show(i)}
                className={cn(
                  "relative flex min-h-[4.75rem] w-full flex-col items-center justify-center gap-1 overflow-hidden rounded-xl bg-(--d-panel) px-1 pt-1.5 pb-2.5 text-center text-[13px] leading-tight font-semibold hover:outline-3 hover:outline-(--d-hover) sm:text-[15px]",
                  isCurrent && "outline-3 outline-(--d-ink)"
                )}
              >
                <Icon aria-hidden="true" className="h-5 w-5 shrink-0" />
                {title}
                {isCurrent && (
                  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1.5 origin-left bg-(--d-action)" style={{ transform: `scaleX(${progress})` }} />
                )}
              </button>
            </li>
          );
        })}
      </ul>
      {canPlay && (
        <button type="button" onClick={toggle} className={cn(TEXT_BUTTON, "mt-2")}>
          {isPlaying ? "Pause animations" : "Play animations"}
        </button>
      )}
    </div>
  );
}
