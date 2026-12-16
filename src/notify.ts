import type { NtError } from "@nexttodo/plugin";
import {
  day,
  ensureYears,
  habitLead,
  habitSkipHoliday,
  isWorkday,
  loggedAt,
  missNote,
  missingItems,
  notifyId,
  notifyText,
  plus,
  read,
  slotMoment,
  state,
  summaryId,
  summaryText,
} from "./habits";

/** NextTodo keeps at most 20 scheduled notifications per plugin; stay under it. */
const MAX_NOTICES = 20;
/** Look this many days ahead for the next undone slot. */
const HORIZON_DAYS = 7;

type Job = { id: string; at: number; title: string; body: string; atLabel?: string };

/** Last schedule we asked NextTodo for: notification id -> fire time + text. Avoids redundant writes. */
const planned = new Map<string, string>();

const ignoreMissing = (e: unknown) => {
  if ((e as NtError).code !== "not_found") throw e;
};

/** Computes which slots should be scheduled and when, without touching NextTodo's notifications. */
async function plan(now: number): Promise<Job[]> {
  await read();
  const horizon = now + HORIZON_DAYS * 24 * 3600 * 1000;

  // Load remote holiday years touched by the window before isWorkday reads them, but only when at
  // least one habit actually skips holidays. Built-in/cached years make this a no-op on most ticks.
  if (state.habits.some(habitSkipHoliday))
    await ensureYears(Array.from({ length: HORIZON_DAYS + 1 }, (_, d) => day(plus(new Date(now), d))));

  const jobs: Job[] = [];
  for (const habit of state.habits) {
    if (habit.timed === false) continue; // count-only habit: no planned time, no reminder
    const lead = habitLead(habit);
    const skipHoliday = habitSkipHoliday(habit);
    for (let slot = 0; slot < habit.goal; slot++) {
      const time = habit.slots[slot] ?? "08:00";
      // Schedule the nearest TWO still-due days. One notice can be lost when an app restarts or
      // the background is frozen; a second, further-out one keeps the slot covered until the next
      // tick repairs the schedule. Checked-in/excused days are skipped.
      let planned = 0;
      for (let d = 0; d <= HORIZON_DAYS; d++) {
        const date = day(plus(new Date(now), d));
        if (loggedAt(habit.id, date, slot) !== undefined || missNote(habit.id, date, slot)) continue;
        if (skipHoliday && !isWorkday(date)) continue;
        const due = slotMoment(date, time);
        if (due <= now) continue; // slot has passed; look on to a later day
        // Fix the fire time once, so every minute-tick computes the SAME value and we never
        // re-schedule (which would cancel and re-arm a notice that's already on its way).
        // If the lead time already passed, fall back to the slot time instead of "now".
        const target = due - lead * 60 * 1000;
        const at = target > now ? target : due;
        if (at > horizon) break;
        const text = notifyText(habit, time, date, slot);
        jobs.push({ id: notifyId(habit.id, date, slot), at, title: text.title, body: text.body, atLabel: `${time} → ${clock(at)}` });
        if (++planned >= 2) break; // two reminders per slot, nearest first
      }
    }
  }
  jobs.sort((a, b) => a.at - b.at);

  // Daily summary: one notice at the configured time if today still has open slots. It gets the
  // first slot in the cap so a busy schedule can never push the day's summary out of the 20.
  let summary: Job | null = null;
  if (state.summaryOn) {
    const today = day(new Date(now));
    const at = slotMoment(today, state.summaryAt);
    if (at > now) {
      const items = missingItems(today);
      if (items.length) {
        const text = summaryText(today, items);
        summary = { id: summaryId(today), at, title: text.title, body: text.body, atLabel: `${state.summaryAt} → ${clock(at)}` };
      }
    }
  }
  return summary ? [summary, ...jobs] : jobs;
}

function clock(ms: number) {
  const d = new Date(ms);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

/**
 * Rebuilds the schedule from current data and settings, writing only what changed. Each slot has a
 * stable id, so re-scheduling replaces rather than stacks; but scheduling still counts as a write
 * (60/min cap), so we keep `planned` in memory and touch NextTodo only on real changes.
 */
export async function refresh() {
  if (!nt.context.can.notify) return;
  const jobs = await plan(Date.now());
  const wanted = new Map<string, Job>();
  for (const job of jobs.slice(0, MAX_NOTICES)) wanted.set(job.id, job);

  // Schedule new or moved ones (a changed summary body counts as changed). One bad id must not
  // stop the rest from being scheduled.
  for (const [id, job] of wanted) {
    const key = `${job.at}|${job.title}|${job.body}`;
    if (planned.get(id) === key) continue;
    try {
      await nt.notify.schedule({ id, at: job.at, title: job.title, body: job.body });
      planned.set(id, key);
    } catch {
      // Keep trying on the next tick; don't fail the whole batch.
    }
  }
  // Cancel ones we own that are no longer wanted: checked in, excused, off-settings, past the cap.
  for (const id of [...planned.keys()]) {
    if (wanted.has(id)) continue;
    try {
      await nt.notify.cancel(id);
      planned.delete(id);
    } catch (e) {
      ignoreMissing(e);
    }
  }
}

/**
 * Call after a check-in or note from a visible frame: the background can't hear our `data` change,
 * so nudge the schedule here to drop the just-done slot's notification immediately. Never let a
 * reminder hiccup get in the way of the user's check-in.
 */
export async function syncAfterChange() {
  if (!nt.context.can.notify) return;
  try {
    await refresh();
  } catch {
    // The minute-tick in the background will retry.
  }
}

/** Cancel everything we may have scheduled and forget our cache. */
export async function clearAll() {
  for (const id of [...planned.keys()]) {
    try {
      await nt.notify.cancel(id);
    } catch (e) {
      ignoreMissing(e);
    }
  }
  planned.clear();
}

/** Per-slot breakdown: why each of today's slots will or won't fire today. */
export async function diagnoseSlots() {
  await read();
  const now = Date.now();
  const today = day(new Date(now));
  if (state.habits.some(habitSkipHoliday)) await ensureYears([today, day(plus(new Date(now), 1))]);
  const clock = (ms: number) => new Date(ms).toLocaleString();
  const zh = nt.context.language === "zh";
  const rows: string[] = [];
  for (const habit of state.habits) {
    if (habit.timed === false) continue; // count-only habit: no reminder to diagnose
    const lead = habitLead(habit);
    const skipHoliday = habitSkipHoliday(habit);
    for (let slot = 0; slot < habit.goal; slot++) {
      const time = habit.slots[slot] ?? "08:00";
      const due = slotMoment(today, time);
      let why: string;
      if (loggedAt(habit.id, today, slot) !== undefined) why = zh ? "今天已打卡 → 顺延到明天" : "done today → tomorrow";
      else if (missNote(habit.id, today, slot)) why = zh ? "今天已记忘记备注 → 顺延到明天" : "missed today → tomorrow";
      else if (skipHoliday && !isWorkday(today)) why = zh ? "今天是节假日且开了跳过 → 顺延到工作日" : "holiday & skipping → next workday";
      else if (due <= now) why = zh ? `今天 ${time} 已过 → 顺延到明天` : `${time} passed today → tomorrow`;
      else {
        const target = due - lead * 60 * 1000;
        const at = target > now ? target : due;
        why = `${zh ? "待发 · 提醒于" : "pending · at"} ${clock(at)}${lead ? ` (${zh ? "提前" : "-"} ${lead}m)` : ""}`;
      }
      rows.push(`${habit.name} #${slot + 1} ${zh ? "计划" : "planned"} ${time} → ${why}`);
    }
  }
  return rows;
}

/** A human-readable snapshot of what the scheduler would do right now, for the settings self-check. */
export async function diagnose() {
  const now = Date.now();
  const canNotify = nt.context.can.notify;
  await read();
  const perHabit = state.habits.map((h) => ({
    name: h.name,
    lead: habitLead(h),
    skipHoliday: habitSkipHoliday(h),
  }));
  let jobs: Job[] = [];
  let error = "";
  try {
    jobs = await plan(now);
  } catch (e) {
    error = String(e);
  }
  const clock = (ms: number) => new Date(ms).toLocaleString();
  return {
    canNotify,
    perHabit,
    habits: state.habits.length,
    slots: state.habits.reduce((n, h) => n + h.goal, 0),
    now: clock(now),
    summaryOn: state.summaryOn,
    summaryAt: state.summaryAt,
    scheduled: [...planned.entries()].map(([id, sig]) => `${id} @ ${clock(Number(sig.split("|")[0]))}`),
    next: jobs.slice(0, MAX_NOTICES).map((j) => ({
      title: j.title,
      body: `${j.body.replace(/\n/g, " / ")} → ${clock(j.at)}`,
      at: j.at,
    })),
    capped: jobs.length > MAX_NOTICES,
    error,
  };
}

/** Sends a real notification ~10 seconds out, to verify this device actually delivers notifications. */
export async function testNotify() {
  if (!nt.context.can.notify) throw new Error("unsupported");
  await nt.notify.schedule({
    id: `selftest:${Date.now()}`,
    at: Date.now() + 10 * 1000,
    title: "每日打卡 · 自检",
    body: "如果你在约 10 秒后看到这条通知，说明本机的通知通道正常",
  });
}
