import type { NtError } from "@nexttodo/plugin";
import { ensureYears, isWorkday } from "./holidayRemote";

/** A habit done `goal` times a day, each at a planned time (`HH:MM`) in `slots`. */
export type Habit = {
  id: string;
  name: string;
  goal: number;
  slots: string[];
  added: number;
  icon?: string;
  /** Whether planned times are set. false = count-only, no per-slot time and no reminders. */
  timed?: boolean;
  /** Minutes before a slot to remind; undefined = on time. */
  lead?: number;
  /** Skip weekends/public holidays for this habit's reminders; undefined = off. */
  skipHoliday?: boolean;
  /** Allow filling in days before creation; undefined/off = those days are inactive (pale, not editable). */
  backfill?: boolean;
  /** Days before creation allowed when backfill is on. 0 = all earlier days (legacy behaviour). */
  backfillDays?: number;
  /** Accent color as a CSS color value (theme-derived preset or a custom color). */
  color?: string;
  /** Explicit check-in dates ("YYYY-MM-DD") picked in the calendar; empty/undefined = every day. */
  dates?: string[];
  /** Unlimited check-ins (∞): no fixed daily goal, no planned times or reminders. */
  unlimited?: boolean;
};

/** Line-style icons (drawn as SVG strokes) matching NextTodo's folder icons, keyed by name. */
export const ICONS = [
  "water", "book", "run", "flower", "moon", "apple", "pen", "target", "ban", "headphone", "cup", "sun",
  "dumbbell", "bike", "brain", "pill", "brush", "guitar", "paw", "sprout", "star", "heart", "flame", "check",
  "home", "car", "camera", "music", "gift", "wallet", "clock", "bulb", "leaf", "umbrella", "key", "computer",
  "phone", "bed", "shopping", "mountain", "smile", "message", "cloud", "lightning", "medal",
  "utensils", "calendar", "bell",
] as const;
export type IconKey = (typeof ICONS)[number];

/** 24×24 stroke paths (fill:none) for each icon, so icons stay monochrome and theme-driven. */
export const ICON_PATHS: Record<IconKey, string> = {
  water: "M12 3s-6 6.5-6 10a6 6 0 0 0 12 0c0-3.5-6-10-6-10z",
  book: "M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2V5zm2-2v16m4-11h5m-5 4h5",
  run: "M13 5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm-1 2l-3 2 2 3 3 1 1 4m-6-6l-3 3m4-8l4 1",
  flower: "M12 12c-2-3-6-3-7 0 1 3 5 3 7 0zm0 0c2-3 6-3 7 0-1 3-5 3-7 0zm0 0c-2-3 0-7 0-7s2 4 0 7zm0 0c0-3 2-4 4-4",
  moon: "M20 14a8 8 0 1 1-10-10 7 7 0 0 0 10 10z",
  apple: "M12 8c-3-3-7 0-7 5 0 4 3 7 5 7 1 0 1-1 2-1s1 1 2 1c2 0 5-3 5-7 0-5-4-8-7-5zm0 0c0-2 1-4 3-5",
  pen: "M4 20l4-1 11-11-3-3L5 16l-1 4zm11-14l3 3",
  target: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
  ban: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM6 6l12 12",
  headphone: "M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H5a1 1 0 0 1-1-1v-4zm16 0h-3v5h2a1 1 0 0 0 1-1v-4z",
  cup: "M4 8h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8zm12 1h2a2 2 0 0 1 0 4h-2M3 21h14",
  sun: "M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 2v2m0 16v2M2 12h2m16 0h2M5.6 5.6l1.4 1.4m10 10l1.4 1.4m0-12.8L17 7M7 17l-1.4 1.4",
  dumbbell: "M3 9v6m3-9v12m12-12v12m3-9v6M6 12h12",
  bike: "M6 18a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm12 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 15l4-7 4 7m0 0l2-4m-8-3h5",
  brain: "M12 6a3 3 0 0 0-6 0 3 3 0 0 0-1 5 3 3 0 0 0 2 5 3 3 0 0 0 5 0V6zm0 0a3 3 0 0 1 6 0 3 3 0 0 1 1 5 3 3 0 0 1-2 5 3 3 0 0 1-5 0",
  pill: "M10.5 20.5a5 5 0 0 1-7-7l7-7a5 5 0 0 1 7 7l-7 7zM7.5 9.5l7 7",
  brush: "M9 21c0-2 1-3 3-3s3 1 3 3H9zm3-3v-5m0 0l6-6 2 2-6 6-2-2z",
  guitar: "M14 4l6 6-3 3-6-6 3-3zM11 7l-7 7 3 3 7-7M5 17l-2 3 3-2",
  paw: "M12 14a3 3 0 0 0-3 3c0 1 1 2 3 2s3-1 3-2a3 3 0 0 0-3-3zM7 12a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm10 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM9.5 8a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm5 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z",
  sprout: "M12 21v-8m0 0c0-4-4-4-6-4 0 4 2 6 6 6zm0 0c0-4 4-4 6-4 0 4-2 6-6 6zM12 9V5",
  star: "M12 3l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1 3-6z",
  heart: "M12 21s-8-5-8-11a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z",
  flame: "M12 3c2 4 6 5 6 10a6 6 0 0 1-12 0c0-3 2-5 3-7 0 2 1 3 2 3 0-2 0-4 1-6z",
  check: "M4 12l5 5L20 6",
  home: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  car: "M5 16l1.5-5h11L19 16m-14 0h14v3H5zM7 19v2m10-2v2M7 16h.01M17 16h.01",
  camera: "M4 8h3l1.5-2h7L17 8h3v11H4zM12 16a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z",
  music: "M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zm11-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
  gift: "M3 10h18v4H3zm1 4v6h16v-6M12 10v10M12 10C9 10 7 9 7 7a2 2 0 0 1 4 0c0 2 1 3 1 3zm0 0c3 0 5-1 5-3a2 2 0 0 0-4 0c0 2-1 3-1 3z",
  wallet: "M3 7h18v12H3zm0 0V5h14M16 13h4",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4v5l4 2",
  bulb: "M9 18h6m-5 3h4M12 3a6 6 0 0 0-4 10c1 1 1 2 1 3h6c0-1 0-2 1-3a6 6 0 0 0-4-10z",
  leaf: "M20 4C10 4 4 9 4 17c0 1 0 2 1 3 8 0 15-6 15-16zM4 20C6 14 11 10 17 8",
  umbrella: "M12 3a9 9 0 0 0-9 9h18a9 9 0 0 0-9-9zm0 9v8a2 2 0 0 0 4 0",
  key: "M14 7a4 4 0 1 0-3 7l-1 1H7v3H4v-3l7-7M14 7l4-4",
  computer: "M3 5h18v12H3zm-1 15h20M9 17v3m6-3v3",
  phone: "M7 3h10v18H7zm4 16h2",
  bed: "M3 18v-8h14a4 4 0 0 1 4 4v4M3 14h18M3 18v2m18-2v2M7 10V7h4v3",
  shopping: "M4 5h2l2 11h10l2-8H7M9 20h.01M17 20h.01",
  mountain: "M3 19l6-11 4 7 2-3 6 7zM8 11l2-4 2 4",
  smile: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01",
  message: "M4 5h16v11H9l-5 4zM8 10h8",
  cloud: "M7 18a4 4 0 0 1 0-8 5 5 0 0 1 10 0 4 4 0 0 1 0 8z",
  lightning: "M13 2L4 14h7l-1 8 9-12h-7z",
  medal: "M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM9 14l-2 7 5-3 5 3-2-7",
  utensils: "M6 3v7a2 2 0 0 0 4 0V3M8 3v18M17 3c-2 2-2 6-2 9h3v9",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v4m8-4v4M8 14h3m3 0h2M8 17h3",
  bell: "M18 9a6 6 0 0 0-12 0c0 5-2 6-2 6h16s-2-1-2-6zM10 19a2 2 0 0 0 4 0",
};

/** Theme-derived preset accents (green / orange / red / purple…), no hardcoded colors. */
export const HABIT_COLOR_PRESETS = [
  { zh: "蓝", en: "Blue", value: "var(--nt-primary)" },
  { zh: "绿", en: "Green", value: "var(--nt-success)" },
  { zh: "橙", en: "Orange", value: "var(--nt-warn)" },
  { zh: "红", en: "Red", value: "var(--nt-error)" },
  { zh: "紫", en: "Purple", value: "var(--nt-chart-5, var(--nt-primary))" },
  { zh: "珊瑚", en: "Coral", value: "color-mix(in oklch, var(--nt-warn) 62%, var(--nt-error) 38%)" },
  { zh: "青柠", en: "Lime", value: "color-mix(in oklch, var(--nt-success) 65%, var(--nt-warn) 35%)" },
  { zh: "玫紫", en: "Magenta", value: "color-mix(in oklch, var(--nt-chart-5, var(--nt-primary)) 72%, var(--nt-error) 28%)" },
] as const;
/** Stable hue index from a habit's id, used only for legacy habits without an explicit color. */
export function habitColorIndex(habit: Habit) {
  let hash = 0;
  for (const ch of habit.id) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  return (Math.abs(hash) >>> 0) % HABIT_COLOR_PRESETS.length;
}
/** Effective accent for a habit: explicit color, else its stable theme-derived preset. */
export const habitColor = (habit: Habit) => habit.color || HABIT_COLOR_PRESETS[habitColorIndex(habit)].value;

/** A stable default icon from a habit's name, until the user picks their own. */
export function defaultIcon(name: string): IconKey {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  return ICONS[Math.abs(hash) % ICONS.length] ?? "check";
}
/** Old builds stored an emoji; anything not in ICONS falls back to a name-based icon. */
export function validIcon(icon: string | undefined, name: string): IconKey {
  // Legacy builds had a "coffee" icon nearly identical to "cup"; keep those habits intact.
  if (icon === "coffee") return "cup";
  return ICONS.includes(icon as IconKey) ? (icon as IconKey) : defaultIcon(name);
}

// One key per thing: two devices writing the same key keep what reached the server last, so a list
// or a count in one key would lose one device's change to the other's.
export const habitKey = (id: string) => `habit:${id}`;
const logKey = (id: string, date: string, slot: number) => `log:${id}:${date}:${slot}`;
const missKey = (id: string, date: string, slot: number) => `miss:${id}:${date}:${slot}`;

const TEXT = {
  zh: {
    edit: "编辑",
    done: "完成",
    add: "添加习惯",
    name: "新习惯，如“喝水”",
    goal: (n: number) => `每天 ${n} 次`,
    goalOf: (name: string) => (name ? `“${name}”每天次数` : "每天次数"),
    miss: "忘记",
    first: "第",
    missPlaceholder: "为什么忘记打卡？",
    save: "保存",
    cancel: "取消",
    streak: (n: number) => `连续 ${n} 天达标`,
    empty: "暂无习惯",
    emptySub: "在下方添加习惯，设定每天次数和打卡时间",
    remove: "删除",
    removeAsk: (name: string) => `删除“${name}”及其打卡记录？`,
    today: "今天",
    todayNone: "今天无需打卡",
    extraCheck: "额外打卡",
    earlier: "前一天",
    later: "后一天",
    statHabits: "习惯",
    statToday: "今日打卡",
    statStreak: "连续达标",
    statChecks: "累计打卡",
    statMisses: "忘记记录",
    heat: "打卡热力图",
    heatSub: "最近 26 周，颜色越深打卡越多",
  },
  en: {
    edit: "Edit",
    done: "Done",
    add: "Add habit",
    name: "A new habit, such as “Drink water”",
    goal: (n: number) => (n === 1 ? "Once a day" : `${n} times a day`),
    goalOf: (name: string) => (name ? `Times a day for “${name}”` : "Times a day"),
    miss: "Missed",
    first: "No.",
    missPlaceholder: "Why did you miss it?",
    save: "Save",
    cancel: "Cancel",
    streak: (n: number) => (n === 1 ? "Met 1 day in a row" : `Met ${n} days in a row`),
    empty: "No habits yet",
    emptySub: "Add one below, with a daily count and times",
    remove: "Delete",
    removeAsk: (name: string) => `Delete “${name}” and its check-ins?`,
    today: "Today",
    todayNone: "No check-in needed today",
    extraCheck: "Extra check-in",
    earlier: "Previous day",
    later: "Next day",
    statHabits: "Habits",
    statToday: "Today",
    statStreak: "Streak",
    statChecks: "Check-ins",
    statMisses: "Misses",
    heat: "Check-in heatmap",
    heatSub: "Last 26 weeks, darker means more check-ins",
  },
};
export const say = () => TEXT[nt.context.language];

export type WeekStart = "sun" | "mon";

/** `date` plus `days`, at noon so a clock change doesn't move it to another day. */
export const plus = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days, 12);
export const day = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
export const monday = (date: Date) => plus(date, -((date.getDay() + 6) % 7));
/** Start of the week containing `date`, following the user's first-day-of-week setting (Sunday by default). */
export const weekStart = (date: Date, first: WeekStart = state.weekStart) =>
  plus(date, -(first === "mon" ? (date.getDay() + 6) % 7 : date.getDay()));
export const week = (start: Date) => Array.from({ length: 7 }, (_, i) => day(plus(start, i)));

/** Whether a habit is active on `date`. Days before creation are inactive unless backfill is on. */
export function habitActiveOn(habit: Habit, date: string) {
  const created = day(new Date(habit.added));
  if (date >= created) return true; // creation day and later are always active
  if (habit.backfill !== true) return false;
  const span = typeof habit.backfillDays === "number" && habit.backfillDays >= 0 ? Math.floor(habit.backfillDays) : 0;
  if (span === 0) return true; // 0 = all earlier days (legacy behaviour)
  // At most `span` days before the creation day.
  const diff = Math.round(
    (new Date(`${created}T12:00:00`).getTime() - new Date(`${date}T12:00:00`).getTime()) / 86400000,
  );
  return diff <= span;
}

/** Default planned times spread over a day: 08:00, 12:00, 16:00, 20:00… */
export function defaultSlots(goal: number) {
  return Array.from({ length: goal }, (_, i) => `${String((8 + i * 4) % 24).padStart(2, "0")}:00`);
}

/** The local `HH:MM` of a check-in's saved time. */
export const clock = (at: number) => {
  const d = new Date(at);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

const slotId = (id: string, date: string, slot: number) => `${id}|${date}|${slot}`;

export const state = {
  habits: [] as Habit[],
  /** A successful check-in's actual time, in ms. */
  logs: new Map<string, number>(),
  /** Why a check-in was missed, by the same slot id. */
  misses: new Map<string, string>(),
  /** First day of the week in the week strip and month calendar; defaults to Sunday. */
  weekStart: "sun" as WeekStart,
  /** Compact view: hides card stats and shows only the current week's squares; off by default. */
  simpleMode: false,
  /** Show extra check-in buttons in the "接下来" panel; off by default. */
  showExtra: false,
  /** Daily summary reminder switch and its HH:MM time; off and 22:00 by default. */
  summaryOn: false,
  summaryAt: "22:00",
  /** Accent chosen for the "新增" button only; does not affect new habits. */
  buttonColor: undefined as string | undefined,
  /** Explicit habit order from long-press sorting; empty = fall back to creation time. */
  order: [] as string[],
};

export const loggedAt = (id: string, date: string, slot: number) => state.logs.get(slotId(id, date, slot));
export const missNote = (id: string, date: string, slot: number) => state.misses.get(slotId(id, date, slot));
/** A slot was marked "forgotten": the key exists, even when the note itself is empty. */
export const hasMiss = (id: string, date: string, slot: number) => state.misses.has(slotId(id, date, slot));
/** All check-in slot numbers logged for `id` on `date`, ascending (unlimited habits can exceed goal). */
export function loggedSlots(id: string, date: string) {
  const prefix = `${id}|${date}|`;
  return [...state.logs.keys()]
    .filter((k) => k.startsWith(prefix))
    .map((k) => Number(k.slice(prefix.length)))
    .filter((n) => Number.isInteger(n) && n >= 0)
    .sort((a, b) => a - b);
}
/** Effective daily goal used for completion and stats: ∞ completes a day with one check-in. */
export const habitGoal = (habit: Habit, date: string) =>
  habit.unlimited ? Math.max(1, loggedSlots(habit.id, date).length) : habit.goal;

/** `goal` and `done` for `date` across every habit. */
export function count(date: string) {
  let goal = 0;
  let done = 0;
  for (const h of state.habits) {
    const n = loggedSlots(h.id, date).length;
    done += n;
    goal += h.unlimited ? Math.max(1, n) : h.goal;
  }
  return { goal, done };
}

/**
 * Overall progress for `date` counted **per habit**, not per slot: a habit counts as done only
 * when every one of its slots is checked in that day. A 2-slot habit and a 5-slot habit thus
 * weight the same (1 + 1 = 2).
 */
export function dayCount(date: string) {
  let goal = 0;
  let done = 0;
  for (const h of state.habits) {
    if (!habitScheduledOn(h, date)) continue;
    goal++;
    if (habitCount(h, date).done >= habitGoal(h, date)) done++;
  }
  return { goal, done };
}

/** `goal` and `done` for one habit on `date`, for its own month heatmap. */
export function habitCount(habit: Habit, date: string) {
  const slots = loggedSlots(habit.id, date);
  let missed = 0;
  for (let s = 0; s < habit.goal; s++) if (state.misses.has(slotId(habit.id, date, s))) missed++;
  return { goal: habitGoal(habit, date), done: slots.length, missed, slots };
}

/** Stats shown under a habit's month calendar (TickTick-style "打卡数据"). */
export function habitStats(habit: Habit, now = new Date()) {
  const y = now.getFullYear();
  const m = now.getMonth();
  const prefix = `${y}-${String(m + 1).padStart(2, "0")}-`;
  let monthChecks = 0;
  let totalChecks = 0;
  const monthDays = new Set<string>();
  const totalDays = new Set<string>();
  const daily = new Map<string, number>();
  for (const [key, at] of state.logs) {
    const [id, dateStr] = key.split("|");
    if (id !== habit.id || typeof at !== "number") continue;
    totalChecks++;
    totalDays.add(dateStr);
    daily.set(dateStr, (daily.get(dateStr) ?? 0) + 1);
    if (dateStr.startsWith(prefix)) {
      monthChecks++;
      monthDays.add(dateStr);
    }
  }
  // Month completion rate: met scheduled days / elapsed scheduled days this month. Rest days and
  // days before the habit existed don't count against the rate, just as they don't break a streak.
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const elapsed = now.getFullYear() === y && now.getMonth() === m ? Math.min(now.getDate(), daysInMonth) : daysInMonth;
  let scheduledDays = 0;
  let metDays = 0;
  for (let d = 1; d <= elapsed; d++) {
    const dateStr = `${prefix}${String(d).padStart(2, "0")}`;
    if (!habitScheduledOn(habit, dateStr)) continue;
    scheduledDays++;
    if ((daily.get(dateStr) ?? 0) >= habitGoal(habit, dateStr)) metDays++;
  }
  const monthRate = scheduledDays ? Math.round((metDays / scheduledDays) * 100) : 0;
  return {
    monthDays: monthDays.size,
    totalDays: totalDays.size,
    monthChecks,
    totalChecks,
    monthRate,
    streak: habitStreak(habit),
    daily,
  };
}

/** Whether `date` is one of the habit's explicitly selected dates (empty = every day). */
export const habitOnDate = (habit: Habit, date: string) =>
  !habit.dates?.length || habit.dates.includes(date);

/** A rest day for `habit`: outside its selected dates, or a skipped weekend / public holiday. */
export const habitRestDay = (habit: Habit, date: string) =>
  !habitOnDate(habit, date) || (habitSkipHoliday(habit) && !isWorkday(date));

/** Whether `habit` is scheduled to be checked in on `date` (active and not a rest day). */
export function habitScheduledOn(habit: Habit, date: string) {
  return habitActiveOn(habit, date) && !habitRestDay(habit, date);
}

/**
 * Days in a row, up to today, on which this habit was scheduled and met its daily goal.
 * Rest days (skipped weekends/holidays) and inactive days are transparent: they neither extend
 * nor reset the streak — only a missed scheduled day does.
 */
export function habitStreak(habit: Habit) {
  const met = (date: string) => habitCount(habit, date).done >= habitGoal(habit, date);
  const created = day(new Date(habit.added));
  let cursor = new Date();
  // Today isn't over yet: don't break the streak if today's check-ins aren't all done.
  if (habitScheduledOn(habit, day(cursor)) && !met(day(cursor))) cursor = plus(cursor, -1);
  let n = 0;
  for (;;) {
    const ds = day(cursor);
    if (ds < created) break;
    if (habitScheduledOn(habit, ds)) {
      if (!met(ds)) break;
      n++;
    }
    cursor = plus(cursor, -1);
  }
  return n;
}

export function totals() {
  const today = day(new Date());
  const { goal, done } = count(today);
  // A day is scheduled when at least one habit is active and not resting. It's met when all of
  // those scheduled habits met their goals. Rest days don't extend or break the streak.
  const scheduled = (date: string) => state.habits.filter((h) => habitScheduledOn(h, date));
  const met = (date: string) => {
    const hs = scheduled(date);
    return hs.length > 0 && hs.every((h) => habitCount(h, date).done >= habitGoal(h, date));
  };
  const earliest = state.habits.length
    ? day(new Date(Math.min(...state.habits.map((h) => h.added))))
    : today;
  let cursor = new Date();
  if (scheduled(today).length > 0 && !met(today)) cursor = plus(cursor, -1);
  let streak = 0;
  for (;;) {
    const ds = day(cursor);
    if (ds < earliest) break;
    if (scheduled(ds).length > 0) {
      if (!met(ds)) break;
      streak++;
    }
    cursor = plus(cursor, -1);
  }
  return { habits: state.habits.length, done, goal, streak, checks: state.logs.size, misses: state.misses.size };
}

export async function read() {
  const keys = await nt.storage.keys();
  const weekStartValue = await nt.storage.get(WEEK_START_KEY);
  state.weekStart = weekStartValue === "mon" ? "mon" : "sun";
  state.simpleMode = (await nt.storage.get(SIMPLE_KEY)) === true;
  state.showExtra = (await nt.storage.get(SHOW_EXTRA_KEY)) === true;
  const summary = (await nt.storage.get(SUMMARY_KEY)) as { on?: boolean; at?: string } | undefined;
  state.summaryOn = summary?.on === true;
  state.summaryAt = validTime(summary?.at, DEFAULT_SUMMARY_AT);
  const buttonColor = await nt.storage.get(BUTTON_COLOR_KEY);
  state.buttonColor = typeof buttonColor === "string" && buttonColor ? buttonColor : undefined;
  const order = await nt.storage.get(ORDER_KEY);
  state.order = Array.isArray(order) ? order.filter((x): x is string => typeof x === "string") : [];
  // One-time carry-over: old builds kept lead/skip globally. Move them into each habit so reminders
  // can be set per habit. The global keys are left in place (harmless) and never read again.
  const oldLead = await nt.storage.get(LEAD_KEY);
  const oldSkip = await nt.storage.get(SKIP_HOLIDAY_KEY);
  const legacyLead = typeof oldLead === "number" && LEAD_OPTIONS.includes(oldLead) ? oldLead : DEFAULT_LEAD;
  const legacySkip = typeof oldSkip === "boolean" ? oldSkip : false;
  const kept = await Promise.all(
    keys.filter((k) => k.startsWith("habit:")).map(async (k) => {
      const value = (await nt.storage.get(k)) as Omit<Habit, "id"> | undefined;
      if (!value) return undefined;
      const goal = Math.max(1, value.goal || 1);
      const slots = (value.slots ?? []).slice(0, goal);
      while (slots.length < goal) slots.push(defaultSlots(goal)[slots.length] ?? "08:00");
      return {
        ...value,
        goal,
        slots,
        id: k.slice("habit:".length),
        timed: value.unlimited === true ? false : value.timed !== false, // older habits all had planned times
        unlimited: value.unlimited === true,
        lead: typeof value.lead === "number" && LEAD_OPTIONS.includes(value.lead) ? value.lead : legacyLead,
        skipHoliday: typeof value.skipHoliday === "boolean" ? value.skipHoliday : legacySkip,
        backfill: value.backfill === true,
        backfillDays: typeof value.backfillDays === "number" && value.backfillDays >= 0 ? Math.floor(value.backfillDays) : 0,
        ...(Array.isArray(value.dates)
          ? { dates: Array.from(new Set(value.dates.filter((d): d is string => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)))).sort() }
          : {}),
      };
    }),
  );
  const rank = (id: string) => {
    const i = state.order.indexOf(id);
    return i < 0 ? Number.MAX_SAFE_INTEGER : i;
  };
  state.habits = kept.filter((h) => h !== undefined).sort((a, b) => {
    const ra = rank(a.id), rb = rank(b.id);
    return ra !== rb ? ra - rb : a.added - b.added;
  });
  state.logs = new Map();
  state.misses = new Map();
  for (const k of keys.filter((k) => k.startsWith("log:"))) {
    const [, id, date, slot] = k.split(":");
    const at = await nt.storage.get(k);
    if (typeof at === "number") state.logs.set(slotId(id, date, Number(slot)), at);
  }
  for (const k of keys.filter((k) => k.startsWith("miss:"))) {
    const [, id, date, slot] = k.split(":");
    const note = await nt.storage.get(k);
    if (typeof note === "string") state.misses.set(slotId(id, date, Number(slot)), note);
  }
}

/** Checks a slot in at the current time, or takes it back; a note is cleared once checked in. */
export async function checkIn(id: string, date: string, slot: number) {
  const key = slotId(id, date, slot);
  if (state.logs.has(key)) {
    await nt.storage.remove(logKey(id, date, slot));
  } else {
    const at = Date.now();
    await nt.storage.set(logKey(id, date, slot), at);
    if (state.misses.has(key)) await nt.storage.remove(missKey(id, date, slot));
  }
}

/** Saves why a slot was missed. Empty text is kept as an (explicit) empty mark; pass null to clear. */
export async function note(id: string, date: string, slot: number, text: string | null) {
  const key = slotId(id, date, slot);
  if (state.logs.has(key)) await nt.storage.remove(logKey(id, date, slot));
  if (text === null) await nt.storage.remove(missKey(id, date, slot));
  else await nt.storage.set(missKey(id, date, slot), text);
}

/** Rewrites a check-in's recorded moment to a chosen HH:MM on the same date. */
export async function setLoggedAt(id: string, date: string, slot: number, time: string) {
  const key = slotId(id, date, slot);
  if (!state.logs.has(key) || !/^\d{2}:\d{2}$/.test(time)) return;
  const [y, m, d] = date.split("-").map(Number);
  const [h, min] = time.split(":").map(Number);
  const at = new Date(y, m - 1, d, h, min).getTime();
  await nt.storage.set(logKey(id, date, slot), at);
  state.logs.set(key, at);
}

/** A slot with a planned time that is still unchecked after that time has passed. */
export function isOverdue(habit: Habit, date: string, slot: number, now = Date.now()) {
  if (habit.timed === false || !habitActiveOn(habit, date) || habitRestDay(habit, date)) return false;
  const time = habit.slots[slot];
  if (!time || loggedAt(habit.id, date, slot) !== undefined || hasMiss(habit.id, date, slot)) return false;
  return slotMoment(date, time) < now;
}

/** Takes off up to `most` logs/notes of deleted habits, each its own write: 60 writes a minute at most. */
export async function tidy(most: number) {
  const kept = new Set(state.habits.map((h) => h.id));
  const gone = [...state.logs.keys(), ...state.misses.keys()]
    .filter((key) => !kept.has(key.split("|")[0]))
    .flatMap((key) => {
      const [id, date, slot] = key.split("|");
      return [logKey(id, date, Number(slot)), missKey(id, date, Number(slot))];
    });
  try {
    for (const key of [...new Set(gone)].slice(0, most)) await nt.storage.remove(key);
  } catch (e) {
    if ((e as NtError).code !== "too_fast") throw e;
  }
}

/** A fresh id for a habit; storage keys are local to the plugin, not server tasks. */
export const newId = () => crypto.randomUUID().slice(0, 8);

/** Redraw at midnight: today moves on with no data changing. */
let midnight = 0;
export function drawAtMidnight(draw: () => unknown) {
  const now = new Date();
  clearTimeout(midnight);
  midnight = setTimeout(() => void draw(), new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime());
}

// ---- Settings shared by the page, panel and background ------------------------------------------

/** Legacy global keys, read once in `read()` to migrate a user's old choice into each habit. */
const LEAD_KEY = "settings:lead";
const SKIP_HOLIDAY_KEY = "settings:skip_holiday";
const WEEK_START_KEY = "settings:week_start";
const SIMPLE_KEY = "settings:simple";
const SHOW_EXTRA_KEY = "settings:show_extra";
const SUMMARY_KEY = "settings:summary";
/** Legacy key: previously coloured the next new habit, now only the "新增" button. */
const BUTTON_COLOR_KEY = "settings:next_color";
const ORDER_KEY = "settings:order";
/** Persists the habit order chosen by long-press drag sorting. */
export const setOrder = (ids: string[]) => {
  state.order = ids;
  return nt.storage.set(ORDER_KEY, ids);
};
export const LEAD_OPTIONS = [0, 5, 10, 15, 30, 60];
export const DEFAULT_LEAD = 0;
export const DEFAULT_SUMMARY_AT = "22:00";
/** Accent for the "新增" button only; stored as a CSS color value. */
export const setButtonColor = (value: string | undefined) => {
  state.buttonColor = value;
  return value ? nt.storage.set(BUTTON_COLOR_KEY, value) : nt.storage.remove(BUTTON_COLOR_KEY);
};

/** Keeps a persisted HH:MM string valid, falling back when missing or malformed. */
export function validTime(value: unknown, fallback: string) {
  return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value) ? value : fallback;
}

/** Saves the first day of the week (0 = Sunday, 1 = Monday, matching `Date#getDay`). */
export function setWeekStart(first: WeekStart) {
  state.weekStart = first === "mon" ? "mon" : "sun";
  return nt.storage.set(WEEK_START_KEY, state.weekStart);
}

/** Saves the compact-mode switch, which hides card stats and limits squares to the current week. */
export function setSimpleMode(on: boolean) {
  state.simpleMode = on === true;
  return nt.storage.set(SIMPLE_KEY, state.simpleMode);
}

/** Saves whether extra check-in buttons appear in the "接下来" panel. */
export function setShowExtra(on: boolean) {
  state.showExtra = on === true;
  return nt.storage.set(SHOW_EXTRA_KEY, state.showExtra);
}

/** Saves the daily summary reminder switch and time, normalising the time first. */
export function setSummary(on: boolean, at: string) {
  state.summaryOn = on === true;
  state.summaryAt = validTime(at, DEFAULT_SUMMARY_AT);
  return nt.storage.set(SUMMARY_KEY, { on: state.summaryOn, at: state.summaryAt });
}

/** This habit's reminder lead in minutes (0 = on time), normalised for safety. */
export const habitLead = (habit: Habit) =>
  typeof habit.lead === "number" && LEAD_OPTIONS.includes(habit.lead) ? habit.lead : DEFAULT_LEAD;
/** Whether this habit skips reminders on weekends/public holidays. */
export const habitSkipHoliday = (habit: Habit) => habit.skipHoliday === true;

/** Persist one habit's reminder settings, keeping its other fields intact. */
export function setReminder(habit: Habit, patch: { lead?: number; skipHoliday?: boolean }) {
  return nt.storage.set(habitKey(habit.id), {
    name: habit.name,
    goal: habit.goal,
    slots: habit.slots,
    added: habit.added,
    icon: validIcon(habit.icon, habit.name),
    lead: habitLead(habit),
    skipHoliday: habitSkipHoliday(habit),
    backfill: habit.backfill === true,
    backfillDays: habit.backfillDays ?? 0,
    ...patch,
  });
}

export const skipHint = () =>
  nt.context.language === "zh"
    ? "开启后周末和法定放假日不提醒，只在工作日提醒。2026–2027 用内置节假日表（与本体一致）；之后自动联网获取国务院安排并缓存，联网失败时按周一到周五判断"
    : "When on, no reminders on weekends or public holidays — only on legal working days. 2026–2027 use a built-in table (in sync with NextTodo); later years are fetched once and cached from the State Council schedule, falling back to weekdays if offline";

export { isWorkday, ensureYears };

/**
 * Text for a slot's reminder notification. The date and slot number are spelled out because a
 * notification can arrive late (system doze / app returning to foreground); a bare "08:30" would
 * then read like a fresh reminder instead of the one from that morning.
 */
export function notifyText(habit: Habit, slotTime: string, date: string, slot: number) {
  const [y, m, d] = date.split("-").map(Number);
  if (nt.context.language === "zh") {
    return { title: habit.name, body: `${m}月${d}日 ${slotTime} · 第 ${slot + 1} 次还没打卡` };
  }
  const label = new Date(y, m - 1, d).toLocaleDateString("en", { month: "short", day: "numeric" });
  return { title: habit.name, body: `${label} ${slotTime} · check-in ${slot + 1} not done yet` };
}

/** The moment a slot fires, in ms: its day at the planned HH:MM. */
export function slotMoment(date: string, hhmm: string) {
  const [y, m, d] = date.split("-").map(Number);
  const [h, min] = hhmm.split(":").map(Number);
  return new Date(y, m - 1, d, h || 0, min || 0).getTime();
}

/** A stable, unique notification id per habit/slot/day; scheduling again replaces it. */
export const notifyId = (habitId: string, date: string, slot: number) => `checkin:${habitId}:${date}:${slot}`;
/** One stable id per day for the daily summary notification. */
export const summaryId = (date: string) => `summary:${date}`;

export type MissingItem = { habit: Habit; slot: number; time: string };

/**
 * Slots still open on `date`: every active slot that isn't checked in (a slot explicitly marked
 * "forgotten" is still open too). Habits that skip holidays contribute nothing on a holiday.
 */
export function missingItems(date: string): MissingItem[] {
  const items: MissingItem[] = [];
  for (const habit of state.habits) {
    if (!habitActiveOn(habit, date)) continue;
    if (habitSkipHoliday(habit) && !isWorkday(date)) continue;
    if (habit.unlimited) continue; // no fixed times or reminders
    for (let slot = 0; slot < habit.goal; slot++) {
      if (loggedAt(habit.id, date, slot) !== undefined) continue;
      items.push({ habit, slot, time: habit.timed === false ? "" : habit.slots[slot] ?? "08:00" });
    }
  }
  return items;
}

/**
 * Text for the daily summary notification: each open slot spelled out with the date, its planned
 * time (when the habit has one) and which check-in of the day it is.
 */
export function summaryText(date: string, items: MissingItem[]) {
  const [y, m, d] = date.split("-").map(Number);
  const zh = nt.context.language === "zh";
  const title = zh ? "每日打卡 · 汇总提醒" : "Daily Check-in · Summary";
  const lines = items.map((it) => {
    const time = it.time || (zh ? "未设时间" : "no fixed time");
    if (zh) return `· ${it.habit.name} ${time} 第 ${it.slot + 1} 次`;
    return `· ${it.habit.name} ${time} check-in ${it.slot + 1}`;
  });
  const head = zh
    ? `${m}月${d}日 还有 ${items.length} 项未完成：`
    : `${new Date(y, m - 1, d).toLocaleDateString("en", { month: "short", day: "numeric" })} — ${items.length} still open:`;
  return { title, body: `${head}\n${lines.join("\n")}` };
}
