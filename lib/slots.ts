// Preferred dates and times, from opening hours. These are never "available"
// times: JS_TRIMS confirms every request. Shared by the browser and server.
import type { OpeningHours } from "./site.ts";

export const DAYS_AHEAD = 28;
const STEP = 30;
/** Queensland has no daylight saving, so Brisbane is always UTC+10. */
const OFFSET = 10 * 60 * 60 * 1000;

const local = (now: number) => new Date(now + OFFSET).toISOString();
const minutesOf = (time: string) =>
  Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
const timeOf = (m: number) =>
  String(Math.floor(m / 60)).padStart(2, "0") +
  ":" +
  String(m % 60).padStart(2, "0");

/** Start times on a date ("2026-12-24") that finish before closing. */
export function timesOn(
  date: string,
  minutes: number,
  hours: OpeningHours[],
  now: number,
) {
  const today = local(now).slice(0, 10);
  if (date < today) return [];
  const from = date === today ? minutesOf(local(now).slice(11, 16)) : -1;
  const day = new Date(date + "T00:00:00Z").getUTCDay();
  const times = new Set<string>();
  for (const h of hours)
    if (h.day === day)
      for (
        let m = minutesOf(h.open);
        m + minutes <= minutesOf(h.close);
        m += STEP
      )
        if (m > from) times.add(timeOf(m));
  return [...times].sort();
}

export function openDates(
  minutes: number,
  hours: OpeningHours[],
  now: number,
  closed: string[],
) {
  const start = Date.parse(local(now).slice(0, 10) + "T00:00:00Z");
  return Array.from({ length: DAYS_AHEAD }, (_, i) =>
    new Date(start + i * 86_400_000).toISOString().slice(0, 10),
  ).filter(
    (d) => !closed.includes(d) && timesOn(d, minutes, hours, now).length,
  );
}

export const dateLabel = (date: string, weekday: "short" | "long" = "short") =>
  new Date(date + "T00:00:00Z").toLocaleDateString("en-AU", {
    weekday,
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
export function timeLabel(time: string) {
  const h = Number(time.slice(0, 2));
  return (
    (h % 12 || 12) + ":" + time.slice(3, 5) + (h < 12 ? "\u00a0am" : "\u00a0pm")
  );
}
