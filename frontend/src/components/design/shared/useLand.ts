"use client";

/** Loads low-resolution land outlines, from the same CDN package the live maps use. */

import { useQuery } from "@tanstack/react-query";
import type { GeoPermissibleObjects } from "d3";

const LAND_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/land-110m.json";

export function useLand(): GeoPermissibleObjects | undefined {
  const { data } = useQuery<GeoPermissibleObjects>({
    queryKey: ["design-land"],
    queryFn: async () => {
      const [{ feature }, res] = await Promise.all([import("topojson-client"), fetch(LAND_URL)]);
      if (!res.ok) throw new Error("Failed to load land outlines");
      const world = await res.json();
      return feature(world, world.objects.land) as unknown as GeoPermissibleObjects;
    },
    staleTime: Infinity,
  });
  return data;
}
