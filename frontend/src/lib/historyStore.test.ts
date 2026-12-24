/** Tests for state kept in browser history, against an in-memory stand-in for the browser's history. */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createHistoryStore } from "./historyStore";

const KEY = "trip";

function createFakeWindow(firstState: Record<string, unknown> | null = null) {
  const entries = [firstState];
  let index = 0;
  const target = new EventTarget();
  return Object.assign(target, {
    location: { pathname: "/trip" },
    history: {
      get state() {
        return entries[index];
      },
      get length() {
        return entries.length;
      },
      pushState(state: Record<string, unknown>) {
        entries.splice(index + 1, Infinity, state);
        index += 1;
      },
      replaceState(state: Record<string, unknown>) {
        entries[index] = state;
      },
      back() {
        index -= 1;
        target.dispatchEvent(new Event("popstate"));
      },
      /** Following an in-page link adds an entry with no state, then reports a popstate. */
      followHash() {
        entries.splice(index + 1, Infinity, null);
        index += 1;
        target.dispatchEvent(new Event("popstate"));
      },
    },
  });
}

let browser: ReturnType<typeof createFakeWindow>;

function openBrowser(state?: Record<string, unknown>) {
  browser = createFakeWindow(state);
  vi.stubGlobal("window", browser);
}

beforeEach(() => {
  vi.useFakeTimers();
  openBrowser();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("createHistoryStore", () => {
  it("should restore the state saved in the current entry", () => {
    openBrowser({ [KEY]: "Paris" });
    const store = createHistoryStore(KEY, "none");
    store.subscribe(() => {});
    expect(store.get()).toBe("Paris");
  });

  it("should read the first state when the entry has none", () => {
    const store = createHistoryStore(KEY, "none", () => "from the address");
    store.subscribe(() => {});
    expect(store.get()).toBe("from the address");
  });

  it("should bring a saved state up to date when it is read", () => {
    openBrowser({ [KEY]: "Paris" });
    const store = createHistoryStore(KEY, "none", undefined, (saved) => `${saved} from Dublin`);
    store.subscribe(() => {});
    expect(store.get()).toBe("Paris from Dublin");
  });

  it("should bring the previous step up to date on Back", () => {
    let home = "London";
    const store = createHistoryStore(KEY, "none", undefined, (saved) => `${saved.split(" ")[0]} ${home}`);
    store.subscribe(() => {});
    store.set("Paris London", true);
    store.set("Rome London", true);
    home = "Dublin";
    browser.history.back();
    expect(store.get()).toBe("Paris Dublin");
  });

  it("should return to the previous step on Back", () => {
    const store = createHistoryStore(KEY, "none");
    store.subscribe(() => {});
    store.set("Paris", true);
    store.set("Rome", true);
    browser.history.back();
    expect(store.get()).toBe("Paris");
  });

  it("should keep a change made just before a step", () => {
    const store = createHistoryStore(KEY, "none");
    store.subscribe(() => {});
    store.set("draft");
    store.set("Rome", true);
    browser.history.back();
    expect(store.get()).toBe("draft");
  });

  it("should not add an entry for a change within a step", () => {
    const store = createHistoryStore(KEY, "none");
    store.subscribe(() => {});
    store.set("draft");
    vi.runAllTimers();
    expect(browser.history.length).toBe(1);
  });

  it("should save a waiting change when the page is hidden", () => {
    const store = createHistoryStore(KEY, "none");
    store.subscribe(() => {});
    store.set("draft");
    browser.dispatchEvent(new Event("pagehide"));
    expect(browser.history.state).toEqual({ [KEY]: "draft" });
  });

  it("should keep the work when an in-page link is followed", () => {
    const store = createHistoryStore(KEY, "none");
    store.subscribe(() => {});
    store.set("Paris");
    browser.history.followHash();
    expect(store.get()).toBe("Paris");
  });

  it("should save the work in the entry an in-page link adds", () => {
    const store = createHistoryStore(KEY, "none");
    store.subscribe(() => {});
    store.set("Paris");
    browser.history.followHash();
    expect(browser.history.state).toEqual({ [KEY]: "Paris" });
  });

  it("should return to an untouched first step on Back", () => {
    const store = createHistoryStore(KEY, "none");
    store.subscribe(() => {});
    store.set("Paris", true);
    browser.history.back();
    expect(store.get()).toBe("none");
  });

  it("should keep what the router stored in the entry", () => {
    openBrowser({ router: "tree" });
    const store = createHistoryStore(KEY, "none");
    store.subscribe(() => {});
    store.set("Paris", true);
    expect(browser.history.state).toEqual({ router: "tree", [KEY]: "Paris" });
  });
});
