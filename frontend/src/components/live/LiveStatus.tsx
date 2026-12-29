/** Says that live prices are on their way, or why they aren't. Nothing when there is nothing to report. */

import { SECONDARY } from "@/components/shared/buttonStyles";
import type { LiveSearch } from "@/hooks/useLiveFares";

export function LiveStatus({ search }: { search: LiveSearch }) {
  const { isLoading, error, retry } = search;
  if (!isLoading && !error) return null;
  return (
    <div role="status" className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border-2 border-dashed border-(--d-ink) p-4 font-semibold">
      <p>{error ?? "Getting live prices…"}</p>
      {error && <button type="button" onClick={retry} className={SECONDARY}>Try again</button>}
    </div>
  );
}
