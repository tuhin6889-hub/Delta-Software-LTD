/** Coverage zone registry — replace/supplement with real service areas. */
export const COVERAGE_AREAS: string[] = [
  "ত্রিশাল", "Trishal",
  "ময়মনসিংহ সদর", "Mymensingh Sadar",
  "ভালুকা", "Bhaluka",
  "গফরগাঁও", "Gaffargaon",
];

export function isCovered(area: string): boolean {
  const q = area.trim().toLowerCase();
  if (!q) return false;
  return COVERAGE_AREAS.some((a) => a.toLowerCase().includes(q) || q.includes(a.toLowerCase()));
}
