/** The currency fares are shown in. Fares are stored in US dollars and converted at the fixed rates below. */

/** Units per US dollar on 26 December 2026. */
export const CURRENCIES = [
  { code: "USD", name: "US dollar", rate: 1 },
  { code: "EUR", name: "Euro", rate: 0.9346 },
  { code: "GBP", name: "British pound", rate: 0.7819 },
  { code: "CAD", name: "Canadian dollar", rate: 1.4349 },
  { code: "MXN", name: "Mexican peso", rate: 19.8725 },
  { code: "AUD", name: "Australian dollar", rate: 1.5336 },
  { code: "SGD", name: "Singapore dollar", rate: 1.2989 },
  { code: "CHF", name: "Swiss franc", rate: 0.8637 },
  { code: "DKK", name: "Danish krone", rate: 6.9842 },
  { code: "SEK", name: "Swedish krona", rate: 10.4969 },
  { code: "PLN", name: "Polish zloty", rate: 4.1332 },
  { code: "AED", name: "UAE dirham", rate: 3.6725 },
  { code: "JPY", name: "Japanese yen", rate: 161.8941 },
  { code: "KRW", name: "South Korean won", rate: 1335.3927 },
  { code: "CNY", name: "Chinese yuan", rate: 6.6886 },
] as const;

export type CurrencyCode = (typeof CURRENCIES)[number]["code"];

const STORAGE_KEY = "cityhopper_currency";
const listeners = new Set<() => void>();
const formatters = new Map(
  CURRENCIES.map(({ code }) => [
    code,
    // US English is the one that marks every other dollar, as in CA$ and A$
    new Intl.NumberFormat("en-US", { style: "currency", currency: code, maximumFractionDigits: 0 }),
  ])
);

function current() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return CURRENCIES.find(({ code }) => code === saved) ?? CURRENCIES[0];
}

export function getCurrency(): CurrencyCode {
  return current().code;
}

export function setCurrency(code: CurrencyCode) {
  localStorage.setItem(STORAGE_KEY, code);
  listeners.forEach((listener) => listener());
}

export function subscribeToCurrency(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function fromUsd(usd: number): number {
  return usd * current().rate;
}

export function toUsd(amount: number): number {
  return amount / current().rate;
}

export function formatMoney(usd: number): string {
  const { code, rate } = current();
  return formatters.get(code)!.format(Math.round(usd * rate));
}

export function currencySymbol(): string {
  return formatters.get(getCurrency())!.formatToParts(0).find((part) => part.type === "currency")!.value;
}
