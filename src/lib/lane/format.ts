export function fmtTime(totalSec: number): string {
  const s = Math.max(0, Math.round(totalSec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const ss = String(sec).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}
export const fmtPace = (secPer100: number) => `${fmtTime(secPer100)}/100m`;
export function fmtDist(m: number, units: "m" | "yd" = "m"): string {
  const v = units === "yd" ? Math.round(m * 1.0936) : m;
  return `${v.toLocaleString("it-IT")} ${units}`;
}
export function fmtDuration(sec: number): string {
  const min = Math.round(sec / 60);
  if (min < 60) return `${min} min`;
  return `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, "0")}`;
}
/** Parse "m:ss" or seconds into seconds; null when invalid. */
export function parseTime(v: string): number | null {
  const t = v.trim();
  if (!t) return null;
  const parts = t.split(":").map((p) => Number(p));
  if (parts.some((p) => !Number.isFinite(p) || p < 0)) return null;
  if (parts.length === 2 && ((parts[1] ?? 0) >= 60 || t.split(":").some((part) => !part.trim()))) return null;
  if (parts.length === 1) return parts[0] ?? null;
  if (parts.length === 2) return (parts[0] ?? 0) * 60 + (parts[1] ?? 0);
  return null;
}
/** CSS pace per 100 m from 400 m and 200 m test times (seconds). */
export function cssFromTest(t400: number, t200: number): number | null {
  if (!(t400 > t200) || t200 <= 0) return null;
  return Math.round((t400 - t200) / 2);
}
export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("it-IT", { day: "numeric", month: "short" });
