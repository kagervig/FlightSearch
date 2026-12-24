"use client";

/**
 * Turns live fares on for this browser tab and shows how many paid searches are left.
 * Database fares are used until the right passphrase is entered. While live fares are on, a
 * button stays on screen so paid searches are never spent unnoticed.
 */

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useLivePassphrase } from "@/hooks/useLivePassphrase";
import { liveHeaders, setPassphrase } from "@/lib/liveData";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
const DIALOG_ID = "live-data-panel";
const HTTP_UNAUTHORIZED = 401;
const HTTP_NOT_SET_UP = 503;

const SOURCES = [
  { name: "Route builder", provider: "SerpAPI", url: "/api/live-routes/usage", note: "Each city uses about 2 searches." },
  { name: "Multi-city search", provider: "RouteStack", url: `${API_URL}/api/live/usage`, note: "One search can use up to 180. Counted by CityHopper." },
];

type Usage = { left: number; limit: number } | { problem: string; isRefused: boolean };

const isUsable = (usage: Usage) => "left" in usage;

export function openLiveDataPanel() {
  document.querySelector<HTMLDialogElement>(`#${DIALOG_ID}`)?.showModal();
}

async function fetchUsage(url: string, passphrase: string): Promise<Usage> {
  try {
    const res = await fetch(url, { headers: liveHeaders(passphrase) });
    if (res.ok) return await res.json();
    if (res.status === HTTP_UNAUTHORIZED) return { problem: "Passphrase not accepted", isRefused: true };
    return { problem: res.status === HTTP_NOT_SET_UP ? "Not set up" : "Couldn't check", isRefused: false };
  } catch {
    return { problem: "Couldn't check", isRefused: false };
  }
}

const fetchAllUsage = (passphrase: string) => Promise.all(SOURCES.map(({ url }) => fetchUsage(url, passphrase)));

export function LiveDataPanel() {
  const passphrase = useLivePassphrase();
  const isLive = passphrase !== null;

  return (
    <>
      {isLive && (
        <>
          {/* Lets the end of the page scroll clear of the button on phones */}
          <div className="h-20 md:hidden" />
          {/* On wider screens it sits to the right of the route builder's side panel */}
          <button
            type="button"
            onClick={openLiveDataPanel}
            className="fixed bottom-4 left-4 z-40 min-h-11 rounded-full bg-amber-300 px-4 text-sm font-semibold text-black shadow-lg md:left-[400px]"
          >
            Live fares on
          </button>
        </>
      )}
      <dialog
        id={DIALOG_ID}
        aria-labelledby={`${DIALOG_ID}-title`}
        className="m-auto w-[min(92vw,420px)] rounded-2xl border border-border bg-card p-6 text-foreground backdrop:bg-black/60"
      >
        <h2 id={`${DIALOG_ID}-title`} className="mb-3 text-lg font-semibold">Live fares</h2>
        {isLive ? <Allowance passphrase={passphrase} /> : <PassphraseForm />}
        <form method="dialog" className="mt-3">
          <button className="min-h-11 w-full rounded-xl border border-border text-sm font-medium">Close</button>
        </form>
      </dialog>
    </>
  );
}

function PassphraseForm() {
  const queryClient = useQueryClient();
  const [error, setError] = useState("");
  const [isChecking, setIsChecking] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const entered = String(new FormData(e.currentTarget).get("passphrase"));
    setIsChecking(true);
    setError("");
    const usage = await fetchAllUsage(entered);
    setIsChecking(false);
    if (usage.some(isUsable)) {
      queryClient.setQueryData(["live-usage"], usage);
      setPassphrase(entered);
      return;
    }
    const isRefused = usage.some((u) => "isRefused" in u && u.isRefused);
    setError(isRefused ? "That passphrase isn't right." : "Live fares aren't available. Check that both servers are set up.");
  }

  return (
    <form onSubmit={handleSubmit}>
      <p className="mb-4 text-sm">You’re seeing fares from our database. Live fares use up paid searches.</p>
      <label className="block text-sm font-medium">
        Passphrase
        <input
          name="passphrase"
          type="password"
          required
          autoComplete="off"
          aria-describedby={`${DIALOG_ID}-error`}
          className="mt-1 h-11 w-full rounded-xl border border-border bg-background px-3 text-base"
        />
      </label>
      <p id={`${DIALOG_ID}-error`} role="alert" className="mt-2 text-sm font-medium">{error}</p>
      <button disabled={isChecking} className="mt-3 min-h-11 w-full rounded-xl bg-amber-300 text-sm font-semibold text-black disabled:opacity-60">
        {isChecking ? "Checking…" : "Turn on live fares"}
      </button>
    </form>
  );
}

function Allowance({ passphrase }: { passphrase: string }) {
  const { data, isFetching, refetch } = useQuery({
    queryKey: ["live-usage"],
    queryFn: () => fetchAllUsage(passphrase),
  });

  return (
    <>
      <dl className="space-y-4">
        {SOURCES.map(({ name, provider, note }, i) => {
          const usage = data?.[i];
          return (
            <div key={name}>
              <dt className="text-sm">{name} ({provider})</dt>
              <dd className="text-lg font-semibold">
                {!usage && "Checking…"}
                {usage && ("left" in usage
                  ? `${usage.left.toLocaleString()} of ${usage.limit.toLocaleString()} searches left this month`
                  : usage.problem)}
              </dd>
              <dd className="text-sm">{note}</dd>
            </div>
          );
        })}
      </dl>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button type="button" disabled={isFetching} onClick={() => refetch()} className="min-h-11 rounded-xl border border-border text-sm font-medium disabled:opacity-60">
          {isFetching ? "Checking…" : "Check again"}
        </button>
        <button type="button" onClick={() => setPassphrase(null)} className="min-h-11 rounded-xl bg-amber-300 text-sm font-semibold text-black">
          Turn off live fares
        </button>
      </div>
    </>
  );
}
