/** Cell shading for fares: the cheapest gets the strongest highlighter yellow, the dearest none. */

const MAX_TINT_PERCENT = 85;

export function heatStyle(price: number, min: number, max: number): { background: string } {
  const cheapness = max === min ? 1 : (max - price) / (max - min);
  const tint = Math.round(cheapness ** 2 * MAX_TINT_PERCENT);
  return { background: `color-mix(in srgb, var(--d-mark) ${tint}%, transparent)` };
}
