/*
 * RouteBuilderContent.tsx - Hop-by-hop flight explorer.
 *
 * Starting from a home airport, the user picks one cheap onward flight at a
 * time to build a custom journey — up to 10 stops — and then closes the loop
 * home or keeps it one way.
 *
 * Layout: sticky header (home + date + theme), then a full-page map with the
 * left panel as a glassy sidebar overlay. On mobile the map is a fixed
 * non-interactive strip at the top and the panel scrolls below it.
 */

"use client";

import { useReducer, useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plane, AlertCircle, RotateCcw } from "lucide-react";
import { useLivePassphrase } from "@/hooks/useLivePassphrase";
import { useSearchCache, buildRouteCacheKey } from "@/hooks/useSearchCache";
import { journeyReducer, initialState, deriveJourney, computeLegTimes, toIsoDate } from "@/lib/journeyReducer";
import { liveHeaders } from "@/lib/liveData";
import type { FlightLeg } from "@/lib/journeyReducer";
import type { ApiAirport, RouteSearchResult, FlyHomeOption, FlyHomeResult } from "@/lib/apiTypes";
import { AirportAutocomplete } from "@/components/AirportAutocomplete";
import { RouteMap } from "@/components/RouteMap";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";
import { ItineraryDrawer } from "@/components/routebuilder/ItineraryDrawer";
import { OnwardFlightCard } from "@/components/routebuilder/OnwardFlightCard";
import { PendingStayPicker } from "@/components/routebuilder/PendingStayPicker";
import { FlyHomeOptions } from "@/components/routebuilder/FlyHomeOptions";
import { TripComplete } from "@/components/routebuilder/TripComplete";
import { MapHUD } from "@/components/routebuilder/MapHUD";
import { Tutorial, isTutorialDone } from "@/components/routebuilder/Tutorial";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

// --- Helper functions ---

function fmtPrice(p: number): string {
  return `£${p.toLocaleString()}`;
}

function fmtDate(d: Date): string {
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
}

// --- Main component ---

export function RouteBuilderContent() {
  const [homeCode, setHomeCode] = useState("");
  const [homeDisplayValue, setHomeDisplayValue] = useState("");
  const [hoveredFlight, setHoveredFlight] = useState<string | null>(null);
  const [departureDate, setDepartureDate] = useState(
    () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );
  const [isPendingStay, setIsPendingStay] = useState(false);
  const [isReturnHomeMode, setIsReturnHomeMode] = useState(false);
  const [showMapHint, setShowMapHint] = useState(true);

  // Tutorial and default-airport state; initialised after mount to avoid SSR mismatch.
  const [showTutorial, setShowTutorial] = useState(false);
  useEffect(() => {
    const saved = localStorage.getItem("cityhopper_home_airport");
    if (saved) {
      try {
        const { code, display } = JSON.parse(saved) as { code: string; display: string };
        setHomeCode(code);
        setHomeDisplayValue(display);
        dispatch({ type: "SET_HOME", code });
        setShowTutorial(false);
      } catch {
        localStorage.removeItem("cityhopper_home_airport");
        setShowTutorial(true);
      }
    } else {
      setShowTutorial(true);
    }
  }, []);
  // Incremented each time a flight is picked so the Tutorial knows to advance from step 2
  const [flightPickCount, setFlightPickCount] = useState(0);

  // Reducer is initialised with a placeholder; SET_HOME resets it once the
  // user picks a home airport.
  const [state, dispatch] = useReducer(journeyReducer, initialState("?"));

  const derived = useMemo(
    () => deriveJourney(state, new Date(departureDate)),
    [state, departureDate]
  );

  const { journey, closed } = state;
  const { hopCount, visitedSet, runningTotal, cumulativeDistanceKm, daysAway, backHomeDate, atCap } = derived;
  const currentCode = journey.at(-1)!.code;

  const passphrase = useLivePassphrase();
  const isLive = passphrase !== null;
  // The next flight leaves once the nights in every city so far are over
  const flightDate = departureDate && toIsoDate(backHomeDate);
  const canSearch = !isLive || flightDate !== "";
  const { getCached: getCachedOnward, setCached: setCachedOnward } = useSearchCache<RouteSearchResult[]>("serpapi");
  const { getCached: getCachedHome, setCached: setCachedHome } = useSearchCache<FlyHomeResult>("serpapi");

  // --- Queries ---

  const airportsQuery = useQuery<ApiAirport[]>({
    queryKey: ["all-airports"],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/airports`);
      if (!res.ok) throw new Error("Failed to load airports");
      return res.json();
    },
    staleTime: Infinity,
  });

  const excludeParam = [...visitedSet].join(",");

  const onwardQuery = useQuery<RouteSearchResult[]>({
    queryKey: ["onward-flights", currentCode, excludeParam, isLive, flightDate],
    queryFn: async () => {
      if (isLive) {
        const key = buildRouteCacheKey(currentCode, flightDate, [...visitedSet]);
        const cached = getCachedOnward(key, flightDate);
        if (cached) return cached;
        const res = await fetch(
          `/api/live-routes/search?origin=${currentCode}&date=${flightDate}&exclude=${excludeParam}`,
          { headers: liveHeaders(passphrase) }
        );
        if (!res.ok) throw new Error("Failed to load flights");
        const data: RouteSearchResult[] = await res.json();
        setCachedOnward(key, flightDate, data);
        return data;
      }
      const res = await fetch(
        `${API_URL}/api/routes/search?origin=${currentCode}&date=${flightDate}&exclude=${excludeParam}`
      );
      if (!res.ok) throw new Error("Failed to load flights");
      return res.json();
    },
    enabled: canSearch && !!homeCode && !closed && !atCap && !isPendingStay,
    staleTime: 60_000,
    // A failed live search may still have been charged for
    retry: isLive ? false : 1,
  });

  const flyHomeQuery = useQuery<FlyHomeResult>({
    queryKey: ["fly-home", currentCode, homeCode, isLive, flightDate],
    queryFn: async () => {
      if (isLive) {
        const key = `${currentCode}|${homeCode}|${flightDate}`;
        const cached = getCachedHome(key, flightDate);
        if (cached) return cached;
        const res = await fetch(
          `/api/live-routes/home?from=${currentCode}&home=${homeCode}&date=${flightDate}`,
          { headers: liveHeaders(passphrase) }
        );
        if (!res.ok) throw new Error("Failed to find route home");
        const data: FlyHomeResult = await res.json();
        setCachedHome(key, flightDate, data);
        return data;
      }
      const res = await fetch(
        `${API_URL}/api/routes/home?from=${currentCode}&home=${homeCode}&date=${flightDate}`
      );
      if (!res.ok) throw new Error("Failed to find route home");
      return res.json();
    },
    enabled: canSearch && !!homeCode && hopCount > 0 && !closed && !isPendingStay && currentCode !== homeCode,
    staleTime: 60_000,
    // A failed live search may still have been charged for
    retry: isLive ? false : 1,
  });

  // Map coordinate lookup: backend uses "latitude"/"longitude", RouteMap expects "lat"/"lng"
  const mapCoords = useMemo(() => {
    if (!airportsQuery.data) return [];
    return airportsQuery.data.map((a) => ({
      code: a.code,
      lat: a.latitude,
      lng: a.longitude,
      city: a.city,
    }));
  }, [airportsQuery.data]);

  const cityByCode = useMemo(() => {
    if (!airportsQuery.data) return new Map<string, string>();
    return new Map(airportsQuery.data.map((a) => [a.code, a.placeName]));
  }, [airportsQuery.data]);

  const nameByCode = useMemo(() => {
    if (!airportsQuery.data) return new Map<string, string>();
    return new Map(airportsQuery.data.map((a) => [a.code, a.name]));
  }, [airportsQuery.data]);

  const journeyCodes = journey.map((h) => h.code);

  // Per-leg metadata for arc midpoint cards (parallel to journey gaps)
  const legMeta = useMemo(
    () => journey.slice(1).map((h) => ({ price: h.price, durationMinutes: h.leg?.durationMinutes })),
    [journey]
  );

  const noRouteHome = flyHomeQuery.isSuccess && flyHomeQuery.data.options.length === 0;

  const flyHomePrice = flyHomeQuery.data?.options[0]?.totalPrice;
  const showClosingActions = !!homeCode && hopCount > 0 && !closed && !isPendingStay && !isReturnHomeMode;

  const spiderCodes = !closed && !isPendingStay && !isReturnHomeMode
    ? (onwardQuery.data?.map((f) => f.destination) ?? [])
    : [];

  // --- Handlers ---

  function handleHomeChange(code: string, city: string) {
    if (city) {
      const display = `${city} (${code})`;
      localStorage.setItem("cityhopper_home_airport", JSON.stringify({ code, display }));
      setHomeCode(code);
      setHomeDisplayValue(display);
      setShowMapHint(true);
      dispatch({ type: "SET_HOME", code });
    } else {
      setHomeCode("");
    }
  }

  function handlePickFlight(flight: RouteSearchResult) {
    const { arriveTime, dayShift } = flight.arrival ?? computeLegTimes(flight.departureTime, flight.durationMinutes);
    const leg: FlightLeg = {
      flightNumber: flight.flightNumber,
      airline: flight.airline,
      departureTime: flight.departureTime,
      durationMinutes: flight.durationMinutes,
      cityName: flight.destinationCity,
      arriveTime,
      dayShift,
      bookingUrl: flight.bookingUrl,
    };
    dispatch({
      type: "APPEND_HOP",
      code: flight.destination,
      price: flight.price,
      distanceKm: flight.distanceKm,
      leg,
    });
    setIsPendingStay(true);
    setFlightPickCount((c) => c + 1);
  }

  function handleConfirmStay(nights: number) {
    dispatch({ type: "SET_NIGHTS", index: journey.length - 1, nights });
    setIsPendingStay(false);
  }

  function handleEnterReturnHomeMode() {
    setIsReturnHomeMode(true);
  }

  function handleSelectReturnOption(option: FlyHomeOption) {
    // Add any connection airports as 0-night hops so the full route draws on the map
    for (const r of option.legs.slice(0, -1)) {
      const { arriveTime, dayShift } = r.arrival ?? computeLegTimes(r.departureTime, r.durationMinutes);
      dispatch({
        type: "APPEND_HOP",
        code: r.destination,
        price: 0,
        distanceKm: r.distanceKm,
        nights: 0,
        leg: { flightNumber: r.flightNumber, airline: r.airline, departureTime: r.departureTime, durationMinutes: r.durationMinutes, cityName: r.destinationCity, arriveTime, dayShift, bookingUrl: r.bookingUrl },
      });
    }
    const lastR = option.legs.at(-1);
    if (lastR) {
      const { arriveTime, dayShift } = lastR.arrival ?? computeLegTimes(lastR.departureTime, lastR.durationMinutes);
      dispatch({
        type: "FLY_HOME",
        price: option.totalPrice,
        distanceKm: lastR.distanceKm,
        leg: { flightNumber: lastR.flightNumber, airline: lastR.airline, departureTime: lastR.departureTime, durationMinutes: lastR.durationMinutes, cityName: lastR.destinationCity, arriveTime, dayShift, bookingUrl: lastR.bookingUrl },
      });
    } else {
      dispatch({ type: "FLY_HOME", price: option.totalPrice });
    }
    setIsReturnHomeMode(false);
  }

  function handleBackFromReturnHome() {
    setIsReturnHomeMode(false);
  }

  function handleUndo() {
    dispatch({ type: "UNDO_HOP" });
    setIsPendingStay(false);
    setIsReturnHomeMode(false);
  }

  function handleOneWay() {
    dispatch({ type: "ONE_WAY" });
  }

  function handleReset() {
    setIsPendingStay(false);
    setIsReturnHomeMode(false);
    dispatch({ type: "RESET" });
  }

  function handleTutorialComplete(code: string, date: string, city: string) {
    const display = `${city} (${code})`;
    localStorage.setItem("cityhopper_home_airport", JSON.stringify({ code, display }));
    setHomeCode(code);
    setHomeDisplayValue(display);
    setDepartureDate(date);
    dispatch({ type: "SET_HOME", code });
  }

  function handleTutorialDismiss() {
    setShowTutorial(false);
  }

  // --- Render ---

  return (
    <div
      className="min-h-screen md:h-screen md:overflow-hidden md:flex md:flex-col"
      style={{ background: "var(--background)" }}
    >
      {/* Sticky header: home airport selector + date + theme */}
      <header
        className="sticky top-0 z-30 border-b md:shrink-0"
        style={{ borderColor: "var(--border)", background: "var(--card)" }}
      >
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-3">
          <a href="/" className="flex items-center gap-2 text-sm font-semibold text-foreground shrink-0">
            <Plane className="w-4 h-4 text-primary" />
            <span className="hidden sm:inline">CityHopper</span>
          </a>

          <div className="flex-1 flex items-center gap-2 min-w-0 max-w-md">
            <div className="flex-1 min-w-0">
              <AirportAutocomplete
                value={homeDisplayValue}
                onChange={handleHomeChange}
                placeholder="Home airport"
                icon={<Plane className="w-4 h-4" />}
              />
            </div>
            <input
              type="date"
              value={departureDate}
              onChange={(e) => setDepartureDate(e.target.value)}
              className="h-9 px-3 rounded-lg border text-sm bg-card text-foreground shrink-0"
              style={{ borderColor: "var(--border)" }}
            />
          </div>

          <div className="ml-auto shrink-0">
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main area: full-page map behind sidebar on desktop, stacked on mobile */}
      <main className="flex-1 relative md:overflow-hidden">

        {/* Full-page interactive map — desktop only */}
        <div className="hidden md:block absolute inset-0">
          <RouteMap
            journey={journeyCodes}
            airports={mapCoords}
            legMeta={legMeta}
            fullPage
            spiderDestinations={spiderCodes}
            hoveredDestination={hoveredFlight}
            onSpiderHover={setHoveredFlight}
            onSpiderClick={(code) => {
              const flight = onwardQuery.data?.find((f) => f.destination === code);
              if (flight) handlePickFlight(flight);
            }}
          />
        </div>

        {/* Mobile map — non-interactive at fixed height */}
        <div
          className="md:hidden border-b"
          style={{ borderColor: "var(--border)" }}
        >
          <RouteMap
            journey={journeyCodes}
            airports={mapCoords}
            legMeta={legMeta}
            mapHeight={260}
            interactive={false}
          />
        </div>

        {/* Empty state hint — centred in the map area to the right of the sidebar */}
        {homeCode && hopCount === 0 && !isPendingStay && !closed && showMapHint && (
          <div
            className="hidden md:flex absolute inset-0 items-center justify-center z-10 pointer-events-none"
            style={{ paddingLeft: "380px" }}
          >
            <div
              className="flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-xl pointer-events-auto"
              style={{
                color: "var(--muted-foreground, var(--muted))",
                background: "color-mix(in srgb, var(--background) 72%, transparent)",
                border: "1px solid var(--border)",
              }}
            >
              Pick a destination from the list to begin
              <button
                type="button"
                onClick={() => setShowMapHint(false)}
                className="ml-1 text-muted hover:text-foreground transition-colors leading-none"
                aria-label="Dismiss hint"
              >
                ×
              </button>
            </div>
          </div>
        )}

        {/* ── Sidebar ── */}
        {/* On mobile: full-width block. On desktop: absolute left-side glassy overlay. */}
        <aside
          className="relative md:absolute md:left-0 md:top-0 md:bottom-0 md:z-20 w-full md:w-[380px] flex flex-col md:border-r md:overflow-hidden border-b md:border-b-0"
          style={{
            borderColor: "var(--border)",
            background: "color-mix(in srgb, var(--card) 96%, transparent)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
          } as React.CSSProperties}
        >
          {!homeCode ? (
            /* Setup prompt */
            <div className="flex-1 flex flex-col items-center justify-center gap-3 p-10 text-center">
              <Plane className="w-10 h-10 text-muted" />
              <p className="text-sm font-medium text-foreground">Pick a home airport to start</p>
              <p className="text-xs text-muted max-w-[240px] leading-relaxed">
                Type your departure city above, then pick flights one hop at a time.
              </p>
            </div>
          ) : (
            <>
              {/* Trip header */}
              <div className="p-4 border-b" style={{ borderColor: "var(--border)" }}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-semibold uppercase tracking-widest text-muted">
                    {closed
                      ? `${hopCount} ${hopCount === 1 ? "city" : "cities"} · ${journey.at(-1)?.code === homeCode ? "round trip" : "one way"}`
                      : `Hop ${hopCount} / 10`}
                  </span>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="flex items-center gap-1 text-xs text-muted hover:text-foreground transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Reset
                  </button>
                </div>

                {/* Breadcrumb — flex-wrap so long chains don't overflow the panel */}
                <div className="flex flex-wrap items-center gap-x-1 gap-y-0.5 mt-1">
                  {journey.map((h, i) => (
                    <span key={`${h.code}-${i}`} className="flex items-center gap-x-1">
                      {i > 0 && <span className="text-muted text-xs">›</span>}
                      <span className={cn(
                        "text-sm tracking-wide",
                        h.code === currentCode && !closed && "text-primary font-semibold"
                      )}>
                        {h.code}
                      </span>
                    </span>
                  ))}
                </div>

                {/* 2×2 stat grid */}
                <div className="grid grid-cols-2 gap-x-6 gap-y-3 mt-3">
                  {[
                    ["Total", runningTotal > 0 ? fmtPrice(runningTotal) : "—"],
                    ["Distance", cumulativeDistanceKm > 0 ? `${cumulativeDistanceKm.toLocaleString()} km` : "—"],
                    ["Days away", daysAway > 0 ? `${daysAway} days` : "—"],
                    [
                      "Back home",
                      daysAway > 0 ? fmtDate(backHomeDate) : "—",
                    ],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted mb-0.5">
                        {label}
                      </p>
                      <p className="text-sm font-medium text-foreground">{value}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Itinerary drawer — visible during trip-building, replaced by TripComplete when closed */}
              {hopCount > 0 && !closed && (
                <ItineraryDrawer
                  journey={journey}
                  onUndo={handleUndo}
                  disableUndo={hopCount <= 0 || closed}
                />
              )}

              {/* Main content area — switches based on mode */}
              {closed ? (
                <div className="flex-1 overflow-y-auto">
                  <TripComplete
                    journey={journey}
                    homeCode={homeCode}
                    cityByCode={cityByCode}
                    onKeepExploring={handleUndo}
                    onReset={handleReset}
                  />
                </div>
              ) : isPendingStay ? (
                <PendingStayPicker
                  cityName={cityByCode.get(currentCode) ?? currentCode}
                  onConfirm={handleConfirmStay}
                />
              ) : isReturnHomeMode ? (
                <FlyHomeOptions
                  options={flyHomeQuery.data?.options ?? []}
                  homeCode={homeCode}
                  currentCode={currentCode}
                  isLoading={flyHomeQuery.isPending}
                  noRoute={noRouteHome}
                  onSelect={handleSelectReturnOption}
                  onHoverOption={() => {}}
                  onBack={handleBackFromReturnHome}
                />
              ) : (
                <>
                  {/* Flight list header */}
                  <div
                    className="px-4 py-2 border-b flex items-center justify-between"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                      {atCap ? "City limit reached" : `Cheapest out of ${currentCode}`}
                    </span>
                    {!atCap && (
                      <span className="text-[10px] text-muted">Price ↑</span>
                    )}
                  </div>

                  {/* Flight list */}
                  <div className="flex-1 overflow-y-auto">
                    {atCap ? (
                      <div className="p-6 text-center text-sm text-muted">
                        Choose fly home or one way below.
                      </div>
                    ) : onwardQuery.isPending ? (
                      <div className="p-3 flex flex-col gap-2">
                        {[...Array(5)].map((_, i) => (
                          <Skeleton key={i} className="h-14 w-full" />
                        ))}
                      </div>
                    ) : onwardQuery.isError ? (
                      <div className="p-4 flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
                        <p className="text-xs text-muted">Could not load flights. Please try again.</p>
                      </div>
                    ) : (onwardQuery.data ?? []).length === 0 ? (
                      <div className="p-8 flex flex-col items-center gap-3 text-center">
                        <Plane className="w-8 h-8 text-muted" />
                        <p className="text-sm text-muted">No onward flights found from {currentCode}.</p>
                      </div>
                    ) : (
                      (onwardQuery.data ?? []).map((flight, idx) => (
                        <OnwardFlightCard
                          key={flight.destination}
                          flight={flight}
                          rank={idx + 1}
                          airportName={nameByCode.get(flight.destination)}
                          isHovered={hoveredFlight === flight.destination}
                          onHoverEnter={() => setHoveredFlight(flight.destination)}
                          onHoverLeave={() => setHoveredFlight(null)}
                          onSelect={() => handlePickFlight(flight)}
                        />
                      ))
                    )}
                  </div>

                  {/* Closing actions (open trip, ≥1 hop) */}
                  {showClosingActions && (
                    <div className="p-4 border-t flex flex-col gap-2" style={{ borderColor: "var(--border)" }}>
                      {noRouteHome ? (
                        <div className="flex items-start gap-2 text-xs text-muted">
                          <AlertCircle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
                          No route home from {currentCode} to {homeCode}.
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={handleEnterReturnHomeMode}
                            disabled={flyHomeQuery.isPending || noRouteHome}
                            className="flex-1 h-10 rounded-xl border border-primary text-primary text-sm font-medium hover:bg-primary/10 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                          >
                            {flyHomeQuery.isPending
                              ? "Finding route…"
                              : flyHomePrice != null
                              ? `Fly home to ${homeCode} · ${fmtPrice(flyHomePrice)}`
                              : `Fly home to ${homeCode}`}
                          </button>
                          <button
                            type="button"
                            onClick={handleOneWay}
                            className="h-10 px-4 rounded-xl border text-sm text-muted hover:text-foreground hover:border-primary/60 transition-colors"
                            style={{ borderColor: "var(--border)" }}
                          >
                            One way
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </aside>

        {/* Map HUD — bottom-right of the visible map area, desktop only */}
        {hopCount > 0 && (
          <div className="hidden md:block absolute bottom-4 right-4 z-10 pointer-events-none">
            <MapHUD journey={journey} homeCode={homeCode} />
          </div>
        )}

        {/* 10-city cap modal — overlays the map area, offset past the sidebar */}
        {atCap && !closed && (
          <div
            className="hidden md:flex absolute inset-0 items-center justify-center z-30"
            style={{
              background: "rgba(15, 17, 28, 0.78)",
              paddingLeft: "380px",
            }}
          >
            <div
              className="mx-4 w-full max-w-sm p-6 rounded-2xl shadow-2xl"
              style={{
                background: "var(--card)",
                border: "1px solid var(--border)",
                boxShadow: "0 16px 40px rgba(0,0,0,0.65)",
              }}
            >
              <h2 className="text-lg font-semibold text-foreground mb-2">Ten cities reached</h2>
              <p className="text-sm text-muted leading-relaxed mb-5">
                That is the limit for one hop chain. Close the loop back to{" "}
                <strong className="text-foreground">{homeCode}</strong>
                {flyHomePrice != null && ` for ${fmtPrice(flyHomePrice)}`}, or stop here and
                keep it one way.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleEnterReturnHomeMode}
                  disabled={flyHomeQuery.isPending || noRouteHome}
                  className="flex-1 h-10 rounded-xl border border-primary text-primary text-sm font-medium hover:bg-primary/10 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  {flyHomePrice != null
                    ? `Fly home to ${homeCode} · ${fmtPrice(flyHomePrice)}`
                    : "Finding route home…"}
                </button>
                <button
                  type="button"
                  onClick={handleOneWay}
                  className="h-10 px-4 rounded-xl border text-sm text-muted hover:text-foreground transition-colors"
                  style={{ borderColor: "var(--border)" }}
                >
                  Finish one way
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Mobile sticky closing action */}
        {showClosingActions && (
          <div
            className="md:hidden sticky bottom-0 p-4 border-t"
            style={{ borderColor: "var(--border)", background: "var(--card)" }}
          >
            {noRouteHome ? (
              <div className="flex items-center gap-2 text-xs text-muted justify-center">
                <AlertCircle className="w-4 h-4 text-destructive shrink-0" />
                No route home from {currentCode} to {homeCode}.
              </div>
            ) : (
              <button
                type="button"
                onClick={handleEnterReturnHomeMode}
                disabled={flyHomeQuery.isPending}
                className="w-full h-12 rounded-xl border border-primary text-primary text-sm font-medium hover:bg-primary/10 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                {flyHomePrice != null
                  ? `Fly home to ${homeCode} · ${fmtPrice(flyHomePrice)}`
                  : "Finding route home…"}
              </button>
            )}
          </div>
        )}

      </main>

      {/* Tutorial overlay — step 1 always shown until a home airport is saved as default */}
      {showTutorial && (
        <Tutorial
          homeCode={homeCode}
          flightPickCount={flightPickCount}
          onComplete={handleTutorialComplete}
          onDismiss={handleTutorialDismiss}
          skipTour={isTutorialDone()}
        />
      )}
    </div>
  );
}
