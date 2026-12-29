/** Keeps work for as long as the browser tab is open, so leaving a screen doesn't lose it. */

export function saveToTab<T>(key: string, value: T) {
  sessionStorage.setItem(key, JSON.stringify(value));
}

export function readFromTab<T>(key: string): T | null {
  const saved = sessionStorage.getItem(key);
  return saved === null ? null : (JSON.parse(saved) as T);
}
