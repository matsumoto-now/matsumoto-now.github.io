/** Metres to a short label: "340 m" (rounded to 10 m) or "2.4 km". */
export function formatDistance(m: number): string {
  return m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1)} km`;
}
