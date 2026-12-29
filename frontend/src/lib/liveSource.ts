/** Answers the same questions as the stored flights, with live prices wherever they have been found. */

import { directMinutesBetween } from "./airports";
import type { Flight, FlightSource } from "./flightSource";
import { exploredFrom, offersFor, type Leg, type LiveOffer } from "./liveFares";
import type { ExploreFare } from "./explore";

const DAY_MS = 24 * 60 * 60 * 1000;

export function createLiveSource(stored: FlightSource): FlightSource {
  const place = (code: string) => stored.airportByCode.get(code);

  /** One search covers one airport, so a city with several is searched from its busiest. */
  const airportFor = (code: string) => place(code)?.airports?.[0] ?? code;

  function legFor(from: string, to: string, date: string): Leg {
    return { from: airportFor(from), to: airportFor(to), date };
  }

  function toFlight(offer: LiveOffer, variant: number, leg: Leg, searched: Flight["searched"]): Flight {
    const arrivalDate = offer.arrives.slice(0, 10);
    const [origin, destination] = [place(leg.from), place(leg.to)];
    const isDirect = offer.via.length === 0;
    return {
      from: leg.from,
      to: leg.to,
      fromName: origin?.name ?? leg.from,
      toName: destination?.name ?? leg.to,
      date: leg.date,
      variant,
      airline: offer.airline,
      flightNumber: offer.flightNumber,
      departureTime: offer.departs.slice(11, 16),
      arriveTime: offer.arrives.slice(11, 16),
      dayShift: Math.round((Date.parse(arrivalDate) - Date.parse(offer.departs.slice(0, 10))) / DAY_MS),
      arrivalDate,
      minutes: offer.minutes,
      directMinutes: isDirect || !origin || !destination ? offer.minutes : directMinutesBetween(origin, destination),
      via: isDirect ? undefined : offer.via,
      price: offer.price,
      searched,
    };
  }

  /** A fare without a time or number yet, which come from the search made once it is picked. */
  function toOutline(fare: ExploreFare, from: string, to: string, date: string): Flight {
    const [origin, destination] = [place(from)!, place(to)!];
    return {
      from, to, fromName: origin.name, toName: destination.name, date, variant: 0,
      airline: fare.airline, flightNumber: "", departureTime: "", arriveTime: "", dayShift: 0, arrivalDate: date,
      minutes: fare.minutes,
      directMinutes: fare.stops === 0 ? fare.minutes : directMinutesBetween(origin, destination),
      stopCount: fare.stops,
      price: fare.price,
    };
  }

  return {
    ...stored,
    flightsBetween(from, to, date) {
      const leg = legFor(from, to, date);
      const offers = offersFor(leg);
      if (!offers?.length) return stored.flightsBetween(from, to, date).map((flight) => ({ ...flight, isStored: true }));
      const searched = from === leg.from && to === leg.to ? undefined : { from, to };
      return offers.map((offer, variant) => toFlight(offer, variant, leg, searched));
    },
    live: {
      legFor,
      statusOf(leg) {
        const offers = offersFor(leg);
        if (!offers) return "unsearched";
        return offers.length > 0 ? "found" : "none";
      },
      flightsFrom(from, date) {
        const origin = airportFor(from);
        return exploredFrom(origin, date)
          ?.filter(({ to }) => place(to))
          .map((fare) => toOutline(fare, origin, fare.to, date));
      },
      returnsFrom(from, date, returnDate) {
        const origin = airportFor(from);
        return exploredFrom(origin, date, returnDate)
          ?.filter(({ to }) => place(to))
          .map((fare) => ({
            out: toOutline(fare, origin, fare.to, date),
            back: toOutline(fare, fare.to, origin, returnDate),
            price: fare.price,
          }));
      },
    },
  };
}
