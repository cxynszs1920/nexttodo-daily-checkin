// The State Council's day-off and make-up-work table, the same one NextTodo itself ships in
// crates/core/src/holidays.json. These years are answered offline and match the app exactly.
// Later years are fetched by holidayRemote.ts from the same upstream dataset.

export type Holiday = { name: string; from: string; to: string; work: string[] };

/** Mainland China only; matches NextTodo's built-in table as of 2026-2027. */
export const holidays: Holiday[] = [
  { name: "元旦", from: "2026-01-01", to: "2026-01-03", work: ["2026-01-04"] },
  { name: "春节", from: "2026-02-15", to: "2026-02-23", work: ["2026-02-14", "2026-02-28"] },
  { name: "清明节", from: "2026-04-04", to: "2026-04-06", work: [] },
  { name: "劳动节", from: "2026-05-01", to: "2026-05-05", work: ["2026-05-09"] },
  { name: "端午节", from: "2026-06-19", to: "2026-06-21", work: [] },
  { name: "中秋节", from: "2026-09-25", to: "2026-09-27", work: [] },
  { name: "国庆节", from: "2026-10-01", to: "2026-10-07", work: ["2026-09-20", "2026-10-10"] },
  { name: "元旦", from: "2027-01-01", to: "2027-01-03", work: [] },
  { name: "春节", from: "2027-02-05", to: "2027-02-13", work: ["2027-01-31", "2027-02-14"] },
  { name: "清明节", from: "2027-04-03", to: "2027-04-05", work: [] },
  { name: "劳动节", from: "2027-05-01", to: "2027-05-05", work: ["2027-05-08"] },
  { name: "端午节", from: "2027-06-09", to: "2027-06-09", work: [] },
  { name: "中秋节", from: "2027-09-15", to: "2027-09-15", work: [] },
  { name: "国庆节", from: "2027-10-01", to: "2027-10-07", work: ["2027-09-26", "2027-10-09"] },
];

/** Dates are `YYYY-MM-DD`; string comparison is chronological. */
export const isDayOff = (date: string) => holidays.some((h) => date >= h.from && date <= h.to);
export const isMakeupWork = (date: string) => holidays.some((h) => h.work.includes(date));

/** Years covered by the built-in table, so we know when to consult the remote source instead. */
export const builtinYears = new Set(holidays.flatMap((h) => [Number(h.from.slice(0, 4)), Number(h.to.slice(0, 4))]));

/** Plain Mon–Fri rule, used when a year's holiday data isn't available (offline or not yet published). */
export function isWorkdayFallback(date: string) {
  const weekday = new Date(`${date}T12:00:00`).getDay();
  return weekday >= 1 && weekday <= 5;
}

/** Whether `date` is a working day using ONLY the built-in table (offline, matches NextTodo). */
export function isWorkdayBuiltin(date: string) {
  if (isMakeupWork(date)) return true;
  if (isDayOff(date)) return false;
  return isWorkdayFallback(date);
}
