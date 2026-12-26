"use client";

/** City or country illustration, with a plain landscape for countries that have neither. */

import { CityScene, SCENE_CODES } from "@/components/design/a/CityScene";
import { useIsNight } from "@/components/design/shared/DesignShell";
import { pickScene } from "@/lib/posterScenes";
import { getAirport, hashUnit } from "@/lib/sampleRouting";
import { cn } from "@/lib/utils";

const LANDSCAPES = [
  { sky: "#f7c9b0", sun: "#fff3d6", far: "#d98f74", near: "#8c4a3d" },
  { sky: "#bfe3ea", sun: "#fff6da", far: "#7fb3b0", near: "#2f6b66" },
  { sky: "#f9dfa3", sun: "#fffaf0", far: "#d9a24e", near: "#7d5a24" },
  { sky: "#d5cdf0", sun: "#fff3ea", far: "#9c8fca", near: "#51467e" },
];

export function Poster({ code, className }: { code: string; className?: string }) {
  const isNight = useIsNight();
  const place = getAirport(code);
  const sceneCode = pickScene({ ...place, code: place.airports?.[0] ?? code }, SCENE_CODES);
  if (sceneCode) return <CityScene code={sceneCode} className={className} />;
  const { sky, sun, far, near } = LANDSCAPES[Math.floor(hashUnit(code) * LANDSCAPES.length)];
  const lean = Math.round(hashUnit(`${code}hill`) * 120);
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 300 300"
      preserveAspectRatio="xMidYMid slice"
      className={cn("h-full w-full", className)}
      style={{ background: sky }}
    >
      <circle cx={70 + lean} cy={110} r={34} fill={sun} />
      <path d={`M0 220L${60 + lean} 130L${150 + lean / 2} 210L${230} 160L300 220V300H0Z`} fill={far} />
      <path d={`M0 250Q${90 + lean / 2} 205 180 246T300 236V300H0Z`} fill={near} />
      {isNight && <rect width={300} height={300} fill="#0a1c3d" opacity={0.62} />}
    </svg>
  );
}
