"use client";

/**
 * Turns live prices on for this browser tab. It looks like the copyright line in the footer, because live prices use
 * paid searches and need a password. While they are on, a button stays on screen so none are spent unnoticed.
 */

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { PRIMARY, SECONDARY } from "@/components/shared/buttonStyles";
import { useLivePassphrase } from "@/hooks/useLivePassphrase";
import { liveHeaders, setPassphrase } from "@/lib/liveData";
import { cn } from "@/lib/utils";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
const DIALOG_ID = "live-prices";
const REFRESH_MS = 60_000;

const PROVIDERS = [
  { name: "Places to fly to", url: "/api/live/usage", note: "Google Flights. One search per city in the route builder." },
  {
    name: "Flights on a route",
    url: `${API_URL}/api/live/usage`,
    note: "RouteStack. One search per route and date. Comparing five cities takes about 90 to 200.",
  },
];

type Usage = { left: number; limit: number } | { problem: string };

async function fetchUsage(url: string, passphrase: string): Promise<Usage> {
  try {
    const response = await fetch(url, { headers: liveHeaders(passphrase) });
    const body = await response.json();
    return response.ok ? body : { problem: body.message ?? body.error ?? "Couldn’t check" };
  } catch {
    return { problem: "Couldn’t be reached" };
  }
}

const fetchAllUsage = (passphrase: string) => Promise.all(PROVIDERS.map(({ url }) => fetchUsage(url, passphrase)));

function openDialog() {
  document.querySelector<HTMLDialogElement>(`#${DIALOG_ID}`)?.showModal();
}

function closeDialog() {
  document.querySelector<HTMLDialogElement>(`#${DIALOG_ID}`)?.close();
}

function PasswordForm() {
  const queryClient = useQueryClient();
  const [problem, setProblem] = useState("");
  const [isChecking, setIsChecking] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const entered = String(new FormData(e.currentTarget).get("password"));
    setIsChecking(true);
    const usage = await fetchAllUsage(entered);
    setIsChecking(false);
    if (usage.every((u) => "problem" in u)) {
      setProblem([...new Set(usage.map((u) => ("problem" in u ? u.problem : "")))].join(". "));
      return;
    }
    queryClient.setQueryData(["live-usage"], usage);
    setPassphrase(entered);
    closeDialog();
  }

  return (
    <form onSubmit={handleSubmit}>
      <label className="block font-semibold">
        Password
        <input
          name="password"
          type="password"
          required
          autoComplete="off"
          aria-describedby={`${DIALOG_ID}-problem`}
          className="mt-1 h-12 w-full rounded-xl border-2 border-(--d-ink) bg-(--d-panel) px-3 text-base"
        />
      </label>
      <p id={`${DIALOG_ID}-problem`} role="alert" className="mt-2 font-semibold">{problem}</p>
      <button disabled={isChecking} className={cn(PRIMARY, "mt-3 w-full")}>{isChecking ? "Checking…" : "Turn on live prices"}</button>
    </form>
  );
}

function SearchesLeft({ passphrase }: { passphrase: string }) {
  const { data } = useQuery({
    queryKey: ["live-usage"],
    queryFn: () => fetchAllUsage(passphrase),
    refetchInterval: REFRESH_MS,
  });
  return (
    <>
      <dl className="space-y-4">
        {PROVIDERS.map(({ name, note }, i) => {
          const usage = data?.[i];
          return (
            <div key={name}>
              <dt className="font-semibold">{name}</dt>
              <dd className="display-type text-xl font-bold">
                {!usage && "Checking…"}
                {usage && ("left" in usage ? `${usage.left.toLocaleString("en")} of ${usage.limit.toLocaleString("en")} searches left` : usage.problem)}
              </dd>
              <dd>{note}</dd>
            </div>
          );
        })}
      </dl>
      <p className="mt-4">Prices are kept for a day in this browser, so looking again is free.</p>
      <button type="button" onClick={() => setPassphrase(null)} className={cn(PRIMARY, "mt-4 w-full")}>Turn off live prices</button>
    </>
  );
}

export function LiveSwitch() {
  const passphrase = useLivePassphrase();
  const queryClient = useQueryClient();
  const isLive = passphrase !== null;

  function handleOpen() {
    // Searches may have been used since the panel was last open
    queryClient.invalidateQueries({ queryKey: ["live-usage"] });
    openDialog();
  }

  return (
    <>
      <p>{isLive ? "Live prices, checked within the last day." : "Stored fares, not live prices."}</p>
      <button type="button" onClick={handleOpen} className="min-h-11 cursor-default">© 2026 CityHopper</button>
      {isLive && (
        <button
          type="button"
          onClick={handleOpen}
          className="fixed bottom-4 left-4 z-40 min-h-11 rounded-full border-2 border-(--d-ink) bg-(--d-mark) px-4 font-semibold text-(--d-ink) shadow-lg"
        >
          Live prices on
        </button>
      )}
      <dialog
        id={DIALOG_ID}
        aria-labelledby={`${DIALOG_ID}-title`}
        className="m-auto w-[min(92vw,26rem)] rounded-2xl border-2 border-(--d-ink) bg-(--d-panel) p-6 text-left text-(--d-ink) backdrop:bg-black/50"
      >
        <h2 id={`${DIALOG_ID}-title`} className="display-type mb-4 text-2xl font-bold">Live prices</h2>
        {isLive ? <SearchesLeft passphrase={passphrase} /> : <PasswordForm />}
        <button type="button" onClick={closeDialog} className={cn(SECONDARY, "mt-3 w-full")}>Close</button>
      </dialog>
    </>
  );
}
