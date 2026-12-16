// Years beyond the built-in table come from NateScarlet/holiday-cn on jsDelivr — the same
// State Council notices NextTodo itself ships, in the same day/isOffDay shape. Each year is
// fetched at most once and cached in nt.storage; the scheduler then reads an in-memory index
// synchronously, so the per-minute tick never waits on the network or repeats a request.

import { builtinYears, isWorkdayBuiltin, isWorkdayFallback } from "./holidays";
import type { NtError } from "@nexttodo/plugin";

const SOURCE = "https://cdn.jsdelivr.net/gh/NateScarlet/holiday-cn@master";
const key = (year: number) => `holiday:remote:${year}`;
/** Retry a failed/missing year no sooner than this, so an unpublished year isn't polled every minute. */
const RETRY_MS = 6 * 3600 * 1000;

type YearData = { off: string[]; work: string[] };
type Day = { date: string; isOffDay: boolean };

/** Loaded years: `null` means "no data available" (offline or not yet published). */
const index = new Map<number, { off: Set<string>; work: Set<string> } | null>();
/** When we last tried a year that had no data, to back off retries. */
const attempted = new Map<number, number>();
/** In-flight loads, so several draws asking for the same year share one request. */
const inflight = new Map<number, Promise<void>>();

const store = (year: number, data: YearData) => {
  index.set(year, { off: new Set(data.off), work: new Set(data.work) });
};

/** Ensures a year's data is in memory. Safe to call every minute: loaded years are skipped. */
export function ensureYear(year: number) {
  if (builtinYears.has(year) || index.has(year)) return Promise.resolve();
  const pending = inflight.get(year);
  if (pending) return pending;
  const task = loadYear(year).finally(() => inflight.delete(year));
  inflight.set(year, task);
  return task;
}

async function loadYear(year: number) {
  const last = attempted.get(year);
  if (last !== undefined && Date.now() - last < RETRY_MS) return;

  try {
    const cached = (await nt.storage.get(key(year))) as YearData | undefined;
    if (cached && Array.isArray(cached.off) && Array.isArray(cached.work)) {
      store(year, cached);
      return;
    }
    const res = await fetch(`${SOURCE}/${year}.json`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = (await res.json()) as { days?: Day[] };
    const off: string[] = [];
    const work: string[] = [];
    for (const d of json.days ?? []) {
      if (typeof d?.date !== "string") continue;
      (d.isOffDay ? off : work).push(d.date);
    }
    const data: YearData = { off, work };
    store(year, data);
    await nt.storage.set(key(year), data);
  } catch (e) {
    // A 404 (year not announced yet) or offline: fall back to weekdays and try again later.
    if ((e as NtError)?.code === "too_fast") throw e;
    index.set(year, null);
    attempted.set(year, Date.now());
  }
}

/** Whether a date's year is answered already (built-in, cached or given up on) — safe to draw. */
export function yearReady(date: string) {
  const year = Number(date.slice(0, 4));
  return builtinYears.has(year) || index.has(year);
}

/** Ensures every year a date list touches is loaded before the scheduler reads `isWorkday`. */
export async function ensureYears(dates: string[]) {
  const years = [...new Set(dates.map((d) => Number(d.slice(0, 4))))].filter((y) => Number.isFinite(y));
  for (const year of years) await ensureYear(year);
}

/** Unified working-day check: built-in table first, then cached remote data, then weekday rule. */
export function isWorkday(date: string) {
  const year = Number(date.slice(0, 4));
  if (builtinYears.has(year)) return isWorkdayBuiltin(date);
  const data = index.get(year);
  if (data) {
    if (data.work.has(date)) return true;
    if (data.off.has(date)) return false;
  }
  return isWorkdayFallback(date);
}
