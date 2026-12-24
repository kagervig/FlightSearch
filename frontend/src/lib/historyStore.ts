/**
 * Keeps a screen's state in the browser's history entry, so Back returns to the
 * previous step and a refresh keeps the work.
 */

// Safari throws if history is written too often, which dragging a slider would do
const WRITE_DELAY_MS = 250;

export interface HistoryStore<T> {
  get: () => T;
  getInitial: () => T;
  subscribe: (listener: () => void) => () => void;
  /** A step gets its own history entry; other changes update the current one. */
  set: (next: T, isStep?: boolean) => void;
}

/** `bringUpToDate` runs on every state read from history, for settings that may have changed since it was saved. */
export function createHistoryStore<T>(
  key: string,
  initial: T,
  readFirst: () => T = () => initial,
  bringUpToDate: (saved: T) => T = (saved) => saved
): HistoryStore<T> {
  let value = initial;
  let path = "";
  let timer: ReturnType<typeof setTimeout> | undefined;
  const listeners = new Set<() => void>();

  function readEntry(): T | undefined {
    return window.history.state?.[key];
  }

  function write(method: "pushState" | "replaceState") {
    clearTimeout(timer);
    timer = undefined;
    // The rest of the entry belongs to the router
    window.history[method]({ ...window.history.state, [key]: value }, "");
  }

  function flush() {
    if (timer) write("replaceState");
  }

  function handlePopState() {
    // Leaving for another page also fires this, before the screen is gone
    if (window.location.pathname !== path) return;
    clearTimeout(timer);
    timer = undefined;
    const saved = readEntry();
    // An in-page link adds an entry with nothing saved in it, and shouldn't lose the work
    if (saved === undefined) write("replaceState");
    else value = bringUpToDate(saved);
    listeners.forEach((listener) => listener());
  }

  return {
    get: () => value,
    getInitial: () => initial,
    subscribe(listener) {
      if (listeners.size === 0) {
        path = window.location.pathname;
        value = bringUpToDate(readEntry() ?? readFirst());
        window.addEventListener("popstate", handlePopState);
        window.addEventListener("pagehide", flush);
      }
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (listeners.size > 0) return;
        clearTimeout(timer);
        timer = undefined;
        window.removeEventListener("popstate", handlePopState);
        window.removeEventListener("pagehide", flush);
      };
    },
    set(next, isStep = false) {
      if (isStep) {
        // Back needs a saved state to return to, even if nothing on this step was changed
        write("replaceState");
        value = next;
        write("pushState");
      } else {
        value = next;
        clearTimeout(timer);
        timer = setTimeout(() => write("replaceState"), WRITE_DELAY_MS);
      }
      listeners.forEach((listener) => listener());
    },
  };
}
