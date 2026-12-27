/** Short or long haul, sort order and region grouping for a flight list. */

import { cn } from "@/lib/utils";
import type { ListSettings } from "./useRouteSession";

interface ListControlsProps {
  settings: ListSettings;
  onChange: (settings: ListSettings) => void;
  /** Weekend lists compare return trips, where regions add nothing. */
  hasGrouping?: boolean;
}

interface SegmentsProps<T extends string> {
  label: string;
  value: T;
  /** A note goes on its own line under the label. */
  options: { value: T; label: string; note?: string }[];
  onChange: (value: T) => void;
}

export function Segments<T extends string>({ label, value, options, onChange }: SegmentsProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex w-fit rounded-xl border-2 border-(--d-ink) bg-(--d-panel) p-0.5">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            "min-h-11 rounded-lg px-3 font-semibold",
            option.note && "px-2 py-1.5 leading-tight sm:px-4",
            value === option.value && "bg-(--d-ink) text-(--d-panel)"
          )}
        >
          {option.label}
          {option.note && <span className="block text-sm font-normal">{option.note}</span>}
        </button>
      ))}
    </div>
  );
}

export function ListControls({ settings, onChange, hasGrouping = true }: ListControlsProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Segments
        label="Flight length"
        value={settings.haul}
        options={[
          { value: "any", label: "Any length" },
          { value: "short", label: "Under 4h" },
          { value: "long", label: "Long haul" },
        ]}
        onChange={(haul) => onChange({ ...settings, haul })}
      />
      <Segments
        label="Show first"
        value={settings.sortBy}
        options={[
          { value: "price", label: "Cheapest" },
          { value: "duration", label: "Shortest" },
        ]}
        onChange={(sortBy) => onChange({ ...settings, sortBy })}
      />
      {hasGrouping && (
        <label className="flex min-h-11 cursor-pointer items-center gap-2 font-semibold">
          <input
            type="checkbox"
            checked={settings.isGrouped}
            onChange={(e) => onChange({ ...settings, isGrouped: e.target.checked })}
            className="h-5 w-5 accent-(--d-ink)"
          />
          Group by region
        </label>
      )}
    </div>
  );
}
