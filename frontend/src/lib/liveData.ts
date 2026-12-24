/** Whether this browser tab uses live fares. Holds the passphrase, which every paid request has to carry. */

export const LIVE_HEADER = "X-Live-Passphrase";

const STORAGE_KEY = "cityhopper_live_passphrase";
const listeners = new Set<() => void>();

export function getPassphrase(): string | null {
  return sessionStorage.getItem(STORAGE_KEY);
}

export function setPassphrase(passphrase: string | null) {
  if (passphrase) sessionStorage.setItem(STORAGE_KEY, passphrase);
  else sessionStorage.removeItem(STORAGE_KEY);
  listeners.forEach((listener) => listener());
}

export function subscribeToPassphrase(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function liveHeaders(passphrase: string | null): HeadersInit {
  return passphrase ? { [LIVE_HEADER]: passphrase } : {};
}
