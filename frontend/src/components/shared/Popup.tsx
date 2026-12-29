"use client";

/**
 * Panel that opens from a button with `popoverTarget`. The browser keeps it above the page, so scrolling panels can't
 * cut it off, and closes it on Escape or an outside click. On phones it is a sheet at the bottom of the screen.
 */

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const GAP = 8;

interface PopupProps {
  id: string;
  label: string;
  className?: string;
  /** Drawn only while open, so it starts afresh each time. An element with `data-autofocus` gets the focus. */
  children: ReactNode;
}

export function closePopup(id: string) {
  document.getElementById(id)?.hidePopover();
}

/** Below the button, or above it where there is more room, and always inside the window. */
function place(popup: HTMLElement) {
  const button = document.querySelector(`[popovertarget="${popup.id}"]`);
  if (!button) return;
  const anchor = button.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = popup;
  const below = anchor.bottom + GAP;
  const isBelow = below + height <= innerHeight || innerHeight - anchor.bottom >= anchor.top;
  const top = isBelow ? Math.min(below, innerHeight - height - GAP) : anchor.top - GAP - height;
  popup.style.setProperty("--popup-top", `${Math.max(GAP, top)}px`);
  popup.style.setProperty("--popup-left", `${Math.max(GAP, Math.min(anchor.left, innerWidth - width - GAP))}px`);
}

export function Popup({ id, label, className, children }: PopupProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const follow = () => ref.current && place(ref.current);
    // Captured, because panels inside the page scroll too
    window.addEventListener("scroll", follow, true);
    window.addEventListener("resize", follow);
    const observer = new ResizeObserver(follow);
    if (ref.current) observer.observe(ref.current);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", follow, true);
      window.removeEventListener("resize", follow);
    };
  }, [isOpen]);

  return (
    <div
      ref={ref}
      id={id}
      popover="auto"
      role="dialog"
      aria-label={label}
      onBeforeToggle={(e) => {
        delete e.currentTarget.dataset.placed;
        if (e.newState === "open") setIsOpen(true);
      }}
      onToggle={(e) => {
        // Cleared only once closed, because the browser hands the focus back to the button from inside the panel
        if (e.newState !== "open") {
          setIsOpen(false);
          return;
        }
        const popup = e.currentTarget;
        place(popup);
        // Kept invisible until now, so it isn't seen jumping into place
        popup.dataset.placed = "true";
        popup.querySelector<HTMLElement>("[data-autofocus]")?.focus({ preventScroll: true });
      }}
      className={cn(
        "fixed inset-auto m-0 overflow-hidden border-2 border-(--d-ink) bg-(--d-panel) p-0 text-left text-base font-normal whitespace-normal text-(--d-ink) opacity-0 shadow-2xl data-placed:opacity-100",
        "max-sm:inset-x-0 max-sm:bottom-0 max-sm:w-full max-sm:max-w-none max-sm:rounded-t-3xl max-sm:border-x-0 max-sm:border-b-0 max-sm:pb-[env(safe-area-inset-bottom)] max-sm:backdrop:bg-black/50",
        "sm:top-(--popup-top) sm:left-(--popup-left) sm:rounded-2xl",
        className
      )}
    >
      {isOpen && children}
    </div>
  );
}
