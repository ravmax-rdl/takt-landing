/**
 * Calendar days as whole numbers since 1 January 1970. The demos live in one
 * fixed week, so nothing on the page depends on the visitor's clock.
 */
export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const dayOf = (year: number, month: number, date: number) =>
  Date.UTC(year, month - 1, date) / 86_400_000;

export function dateOf(day: number) {
  const date = new Date(day * 86_400_000);
  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    date: date.getUTCDate(),
  };
}

/** 0 is Monday. */
export const weekdayOf = (day: number) => (((day + 3) % 7) + 7) % 7;
export const weekStart = (day: number) => day - weekdayOf(day);

/** Thursday 24 December 2026, the day takt 0.1.0 came out. */
export const TODAY = dayOf(2026, 12, 24);
/** 12:40 */
export const NOW = 12 * 60 + 40;

export const clock = (minutes: number) => {
  const m = ((minutes % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

export function span(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return [h ? `${h}h` : "", m || !h ? `${m}m` : ""].filter(Boolean).join(" ");
}

export function dayLabel(day: number) {
  if (day === TODAY) return "Today";
  if (day === TODAY + 1) return "Tomorrow";
  const { date, month } = dateOf(day);
  return `${WEEKDAYS[weekdayOf(day)]} ${date} ${MONTHS[month - 1].slice(0, 3)}`;
}
