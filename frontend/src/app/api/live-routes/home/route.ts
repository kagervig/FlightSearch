/** GET /api/live-routes/home — wraps SerpAPI google_flights to find return flights
 *  from the current city back to the home airport. Only called when SERPAPI_ENABLED is true. */

import { NextRequest, NextResponse } from "next/server";
import type { FlyHomeOption, RouteSearchResult } from "@/lib/apiTypes";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const from = searchParams.get("from");
  const home = searchParams.get("home");
  const date = searchParams.get("date");

  if (!from || !home || !date) {
    return NextResponse.json(
      { message: "Missing required query params: from, home, date" },
      { status: 400 }
    );
  }

  const apiKey = process.env.SERPAPI_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { message: "SERPAPI_KEY is not configured" },
      { status: 500 }
    );
  }

  try {
    const url = new URL("https://serpapi.com/search");
    url.searchParams.set("engine", "google_flights");
    url.searchParams.set("departure_id", from);
    url.searchParams.set("arrival_id", home);
    url.searchParams.set("outbound_date", date);
    url.searchParams.set("type", "2");
    url.searchParams.set("currency", "GBP");
    url.searchParams.set("hl", "en");
    url.searchParams.set("api_key", apiKey);

    const response = await fetch(url.toString());
    if (!response.ok) {
      return NextResponse.json(
        { message: `SerpAPI request failed: ${response.statusText}` },
        { status: 502 }
      );
    }

    const data = await response.json();

    const bookingUrl = `https://www.google.com/travel/flights?q=Flights+from+${from}+to+${home}+on+${date}`;

    type SerpFlight = {
      departure_airport?: { id?: string; name?: string };
      arrival_airport?: { id?: string; name?: string };
      airline?: string;
      flight_number?: string;
      duration?: number;
    };

    type SerpItinerary = {
      flights?: SerpFlight[];
      total_duration?: number;
      price?: number;
    };

    const itineraries: SerpItinerary[] = [
      ...((data.best_flights ?? []) as SerpItinerary[]).slice(0, 5),
      ...((data.other_flights ?? []) as SerpItinerary[]),
    ].slice(0, 5);

    const options: FlyHomeOption[] = itineraries.map((itinerary) => {
      const flights = itinerary.flights ?? [];

      const legs: RouteSearchResult[] = flights.map((flight) => ({
        flightNumber: flight.flight_number ?? "",
        origin: flight.departure_airport?.id ?? from,
        destination: flight.arrival_airport?.id ?? home,
        destinationCity: flight.arrival_airport?.name ?? home,
        price: 0,
        airline: flight.airline ?? "",
        departureTime: "",
        distanceKm: 0,
        durationMinutes: flight.duration ?? 0,
        bookingUrl,
        stops: 0,
      }));

      return {
        direct: flights.length === 1,
        legs,
        totalPrice: itinerary.price ?? 0,
        totalDurationMinutes: itinerary.total_duration ?? 0,
      };
    });

    return NextResponse.json({ options });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ message }, { status: 500 });
  }
}
