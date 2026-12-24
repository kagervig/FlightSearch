/** Names, regions, clocks and airlines for the sample airports. */

export type Region =
  | "Europe"
  | "Africa and the Middle East"
  | "North America"
  | "Latin America"
  | "East Asia"
  | "Southeast Asia"
  | "South Asia"
  | "Australia";

interface AirportDetails {
  name: string;
  region: Region;
  /** Hours ahead of UTC in February; the sample ignores daylight saving. */
  utc: number;
}

export const AIRPORT_DETAILS: Record<string, AirportDetails> = {
  LGW: { name: "London Gatwick", region: "Europe", utc: 0 },
  CDG: { name: "Paris Charles de Gaulle", region: "Europe", utc: 1 },
  FCO: { name: "Rome Fiumicino", region: "Europe", utc: 1 },
  BUD: { name: "Budapest Ferenc Liszt", region: "Europe", utc: 1 },
  IBZ: { name: "Ibiza Airport", region: "Europe", utc: 1 },
  LIS: { name: "Lisbon Humberto Delgado", region: "Europe", utc: 0 },
  AMS: { name: "Amsterdam Schiphol", region: "Europe", utc: 1 },
  ATH: { name: "Athens International", region: "Europe", utc: 2 },
  IST: { name: "Istanbul Airport", region: "Europe", utc: 3 },
  RAK: { name: "Marrakesh Menara", region: "Africa and the Middle East", utc: 1 },
  KEF: { name: "Reykjavik Keflavik", region: "Europe", utc: 0 },
  YYZ: { name: "Toronto Pearson", region: "North America", utc: -5 },
  JFK: { name: "New York John F. Kennedy", region: "North America", utc: -5 },
  MIA: { name: "Miami International", region: "North America", utc: -5 },
  MEX: { name: "Mexico City Benito Juárez", region: "Latin America", utc: -6 },
  LAX: { name: "Los Angeles International", region: "North America", utc: -8 },
  ICN: { name: "Seoul Incheon", region: "East Asia", utc: 9 },
  BKK: { name: "Bangkok Suvarnabhumi", region: "Southeast Asia", utc: 7 },
  DPS: { name: "Bali Ngurah Rai", region: "Southeast Asia", utc: 8 },
  HKG: { name: "Hong Kong International", region: "East Asia", utc: 8 },
  CEB: { name: "Mactan-Cebu International", region: "Southeast Asia", utc: 8 },
  DUB: { name: "Dublin Airport", region: "Europe", utc: 0 },
  BCN: { name: "Barcelona El Prat", region: "Europe", utc: 1 },
  MAD: { name: "Madrid Barajas", region: "Europe", utc: 1 },
  SVQ: { name: "Seville Airport", region: "Europe", utc: 1 },
  OPO: { name: "Porto Francisco Sá Carneiro", region: "Europe", utc: 0 },
  NAP: { name: "Naples International", region: "Europe", utc: 1 },
  VCE: { name: "Venice Marco Polo", region: "Europe", utc: 1 },
  PMO: { name: "Palermo Falcone Borsellino", region: "Europe", utc: 1 },
  BER: { name: "Berlin Brandenburg", region: "Europe", utc: 1 },
  MUC: { name: "Munich Airport", region: "Europe", utc: 1 },
  VIE: { name: "Vienna International", region: "Europe", utc: 1 },
  PRG: { name: "Prague Václav Havel", region: "Europe", utc: 1 },
  KRK: { name: "Kraków John Paul II", region: "Europe", utc: 1 },
  CPH: { name: "Copenhagen Kastrup", region: "Europe", utc: 1 },
  ARN: { name: "Stockholm Arlanda", region: "Europe", utc: 1 },
  OSL: { name: "Oslo Gardermoen", region: "Europe", utc: 1 },
  HEL: { name: "Helsinki Vantaa", region: "Europe", utc: 2 },
  RIX: { name: "Riga International", region: "Europe", utc: 2 },
  ZRH: { name: "Zurich Airport", region: "Europe", utc: 1 },
  SPU: { name: "Split Airport", region: "Europe", utc: 1 },
  MLA: { name: "Malta International", region: "Europe", utc: 1 },
  SOF: { name: "Sofia Airport", region: "Europe", utc: 2 },
  TUN: { name: "Tunis Carthage", region: "Africa and the Middle East", utc: 1 },
  CAI: { name: "Cairo International", region: "Africa and the Middle East", utc: 2 },
  DXB: { name: "Dubai International", region: "Africa and the Middle East", utc: 4 },
  BOS: { name: "Boston Logan", region: "North America", utc: -5 },
  BOG: { name: "Bogotá El Dorado", region: "Latin America", utc: -5 },
  LIM: { name: "Lima Jorge Chávez", region: "Latin America", utc: -5 },
  NRT: { name: "Tokyo Narita", region: "East Asia", utc: 9 },
  TPE: { name: "Taipei Taoyuan", region: "East Asia", utc: 8 },
  PVG: { name: "Shanghai Pudong", region: "East Asia", utc: 8 },
  SIN: { name: "Singapore Changi", region: "Southeast Asia", utc: 8 },
  KUL: { name: "Kuala Lumpur International", region: "Southeast Asia", utc: 8 },
  HAN: { name: "Hanoi Noi Bai", region: "Southeast Asia", utc: 7 },
  SGN: { name: "Ho Chi Minh City Tan Son Nhat", region: "Southeast Asia", utc: 7 },
  DEL: { name: "Delhi Indira Gandhi", region: "South Asia", utc: 5.5 },
  CPT: { name: "Cape Town International", region: "Africa and the Middle East", utc: 2 },
  SYD: { name: "Sydney Kingsford Smith", region: "Australia", utc: 11 },
};

/** IATA airline codes based in each country. Countries without one use the other end's airlines. */
export const COUNTRY_CARRIERS: Record<string, string[]> = {
  "United Kingdom": ["BA", "U2"],
  France: ["AF", "U2"],
  Italy: ["AZ", "FR"],
  Hungary: ["FR"],
  Spain: ["VY", "IB", "FR"],
  Portugal: ["TP", "FR"],
  Netherlands: ["KL", "U2"],
  Greece: ["FR", "U2"],
  "Türkiye": ["TK", "PC"],
  Morocco: ["AT", "FR"],
  Iceland: ["FI"],
  Canada: ["AC"],
  "United States": ["DL", "AA", "UA"],
  Mexico: ["AM"],
  "South Korea": ["KE", "OZ"],
  Thailand: ["TG"],
  Indonesia: ["GA"],
  "Hong Kong": ["CX"],
  Ireland: ["EI", "FR"],
  Germany: ["LH", "U2"],
  Austria: ["OS", "FR"],
  Czechia: ["FR", "U2"],
  Poland: ["FR"],
  Denmark: ["SK"],
  Sweden: ["SK"],
  Norway: ["SK"],
  Finland: ["AY"],
  Latvia: ["FR"],
  Switzerland: ["LX", "U2"],
  Croatia: ["U2"],
  Malta: ["FR"],
  Bulgaria: ["FR"],
  Egypt: ["MS"],
  "United Arab Emirates": ["EK"],
  Colombia: ["AV"],
  Peru: ["LA"],
  Japan: ["NH", "JL"],
  Taiwan: ["BR", "CI"],
  China: ["MU"],
  Singapore: ["SQ"],
  Malaysia: ["MH"],
  Vietnam: ["VN"],
  India: ["AI"],
  "South Africa": ["SA"],
  Australia: ["QF"],
};
