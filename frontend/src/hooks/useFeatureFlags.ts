"use client";

import { useQuery } from "@tanstack/react-query";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export interface FeatureFlags {
  serpApiEnabled: boolean;
  routeStackEnabled: boolean;
}

/** Returned when the backend is unreachable or the config call fails — safe fallback to DB mode. */
const DISABLED: FeatureFlags = { serpApiEnabled: false, routeStackEnabled: false };

/** Fetches active feature flags from the backend once per session.
 *  Falls back to all-disabled if the endpoint is unreachable. */
export function useFeatureFlags(): FeatureFlags {
  const { data } = useQuery<FeatureFlags>({
    queryKey: ["feature-flags"],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/config`);
      if (!res.ok) return DISABLED;
      return res.json();
    },
    staleTime: Infinity,
    retry: false,
  });
  return data ?? DISABLED;
}
