/** IATA two-letter airline code → full name lookup. */
export const AIRLINE_NAMES: Record<string, string> = {
  AC: "Air Canada", WS: "WestJet", PD: "Porter Airlines", TS: "Air Transat",
  AA: "American Airlines", DL: "Delta Air Lines", UA: "United Airlines",
  B6: "JetBlue", WN: "Southwest Airlines", AS: "Alaska Airlines",
  NK: "Spirit Airlines", F9: "Frontier Airlines", G4: "Allegiant Air",
  BA: "British Airways", VS: "Virgin Atlantic", U2: "easyJet", FR: "Ryanair",
  LH: "Lufthansa", AF: "Air France", KL: "KLM", IB: "Iberia", VY: "Vueling",
  AZ: "ITA Airways", SK: "SAS", AY: "Finnair", LX: "Swiss", OS: "Austrian",
  SN: "Brussels Airlines", TP: "TAP Air Portugal", EI: "Aer Lingus",
  FI: "Icelandair", TK: "Turkish Airlines", PC: "Pegasus Airlines",
  EK: "Emirates", QR: "Qatar Airways", EY: "Etihad Airways",
  SV: "Saudia", GF: "Gulf Air", WY: "Oman Air",
  SQ: "Singapore Airlines", CX: "Cathay Pacific", NH: "ANA",
  JL: "Japan Airlines", KE: "Korean Air", OZ: "Asiana Airlines",
  CI: "China Airlines", BR: "EVA Air", CA: "Air China",
  MU: "China Eastern", CZ: "China Southern", MH: "Malaysia Airlines",
  TG: "Thai Airways", VN: "Vietnam Airlines", GA: "Garuda Indonesia",
  AI: "Air India", "6E": "IndiGo", UK: "Vistara",
  QF: "Qantas", VA: "Virgin Australia", NZ: "Air New Zealand",
  LA: "LATAM Airlines", G3: "Gol", AD: "Azul", AV: "Avianca",
  CM: "Copa Airlines", AM: "Aeromexico", Y4: "Volaris",
  AT: "Royal Air Maroc", ET: "Ethiopian Airlines", KQ: "Kenya Airways",
  SA: "South African Airways", MS: "EgyptAir",
};

/** Returns the full airline name for a given IATA code, or the code itself if not found. */
export function airlineName(code: string): string {
  return AIRLINE_NAMES[code] ?? code;
}
