import "./style.css";
import { yearReady } from "./holidayRemote";
import { syncAfterChange } from "./notify";
import {
  type Habit,
  type IconKey,
  ICONS,
  ICON_PATHS,
  LEAD_OPTIONS,
  checkIn,
  clock,
  day,
  dayCount,
  defaultSlots,
  drawAtMidnight,
  ensureYears,
  habitActiveOn,
  habitColor,
  habitColorIndex,
  HABIT_COLOR_PRESETS,
  habitCount,
  habitKey,
  habitLead,
  habitRestDay,
  habitSkipHoliday,
  habitStats,
  hasMiss,
  isOverdue,
  loggedAt,
  loggedSlots,
  missNote,
  newId,
  note,
  plus,
  read,
  setButtonColor,
  setLoggedAt,
  setOrder,
  state,
  tidy,
  totals,
  validIcon,
  week,
  weekStart,
} from "./habits";

const $ = <T extends HTMLElement = HTMLElement>(sel: string) => document.querySelector<T>(sel)!;
const svgEl = (tag: string) => document.createElementNS("http://www.w3.org/2000/svg", tag);

const TEXT = {
  zh: {
    title: "每日打卡",
    recent: "最近七天",
    weekOf: (a: string, b: string) => `${a} – ${b}`,
    add: "新增",
    todayCheck: "今日打卡",
    todayShort: "今日",
    restToday: "今天无需打卡",
    restTodayTitle: "今天无需打卡，可额外打卡",
    restDay: "无需打卡",
    week: "本周",
    total: "累计",
    totalLabel: "总打卡",
    streakLabel: "持续",
    days: "天",
    times: "次",
    nth: (n: number) => `第 ${n} 次`,
    nthFraction: (n: number, goal: number) => `第 ${n}/${goal} 次`,
    backToWeek: "回到本周",
    noTime: "不设时间",
    withTime: "设定打卡时间",
    timeHint: "关闭后只按次数打卡，不设定时间，也不会提醒",
    editTime: "改时间",
    pickTime: "点选时间",
    cancelCheck: "取消打卡",
    dailyGoal: (n: number) => `每天 ${n} 次`,
    streakDays: (n: number) => `连续 ${n} 天达标`,
    checkin: "打卡",
    done: "完成",
    edit: "编辑",
    save: "保存",
    cancel: "取消",
    remove: "删除",
    removeAsk: (name: string) => `删除“${name}”及其打卡记录？此操作不可撤销。`,
    newHabit: "新建习惯",
    editHabit: "编辑习惯",
    name: "习惯名称，如：阅读",
    goalOf: (name: string) => (name ? `“${name}”每天次数` : "每天次数"),
    iconOf: "图标",
    timesOfDay: "打卡时间",
    timeOf: (n: number) => `第 ${n} 次时间`,
    remindEarly: "提前提醒",
    skipHoliday: "跳过节假日",
    leadOf: (n: number) => (n === 0 ? "准时" : `提前 ${n} 分钟`),
    skipHint: "开启后该习惯在周末和法定放假日不提醒，只在工作日提醒",
    backfill: "补记创建日之前",
    backfillHint: "开启后可为该习惯补记创建之前的日期；默认关闭，关闭时创建之前的日期不可编辑。天数范围填 0 表示创建之前的所有日期，填 N 表示最多补记之前 N 天。",
    backfillDays: "可补记天数（0=全部，N=之前N天）",
    monthDays: "月打卡",
    totalDays: "总打卡",
    monthRate: "月完成率",
    curStreak: "当前连续",
    monthAmount: "月完成量",
    dailyTitle: "每日完成量（次）",
    month: (y: number, m: number) => `${y} 年 ${m + 1} 月`,
    yearMonth: (y: number, m: number) => `${y}年${m + 1}月`,
    fullDate: (date: string) => {
      const [y, m, d] = date.split("-").map(Number);
      return `${y}年${m}月${d}日`;
    },
    thisMonth: "本月",
    today: "回到今天",
    yearOf: (y: number) => `${y}年`,
    pickMonth: "点月份查看该月打卡",
    weekdayOf: (i: number) => `周${["日", "一", "二", "三", "四", "五", "六"][i]}`,
    prevMonth: "上个月",
    nextMonth: "下个月",
    checkedAt: (time: string) => `已打卡 · ${time}`,
    missedNote: (why: string) => `忘记 · ${why}`,
    missPlaceholder: "为什么忘记打卡？",
    miss: "忘记",
    missTitle: "未完成的打卡记录",
    noNotes: "暂无未完成的打卡记录",
    autoMiss: "未打卡",
    autoShort: "缺卡",
    extraCheckin: "额外打卡",
    tips: "点日期查看当天打卡 · 点圆圈打卡或取消，点时间可修改",
    emptyTitle: "从一个小习惯开始",
    empty: "点右上角“新增”，设定每天次数和打卡时间",
    colorTitle: "事项颜色",
    buttonColor: "按钮颜色",
    colorCustom: "自定义颜色",
    colorConfirm: "确定",
    pickColor: "点此选颜色",
    pickDates: "选择执行日期",
    datesHint: "不选日期则每天执行；点月份名全选或取消该月，点方块逐个选取",
    datesSelected: (n: number) => `已选 ${n} 天`,
    clearDates: "清空",
    everyDay: "每天执行",
    inactiveDay: "不可打卡",
    unlimited: "不限次数",
  },
  en: {
    title: "Daily Check-in",
    recent: "Last 7 days",
    weekOf: (a: string, b: string) => `${a} – ${b}`,
    add: "Add",
    todayCheck: "Today",
    todayShort: "Today",
    restToday: "No check-in needed today",
    restTodayTitle: "No check-in needed today, extra check-in allowed",
    restDay: "No check-in needed",
    week: "Week",
    total: "Total",
    totalLabel: "Total",
    streakLabel: "Streak",
    days: "d",
    times: "×",
    nth: (n: number) => `No. ${n}`,
    nthFraction: (n: number, goal: number) => `No. ${n}/${goal}`,
    backToWeek: "Back to this week",
    noTime: "No fixed times",
    withTime: "Set check-in times",
    timeHint: "Off = count-only, no planned times and no reminders",
    editTime: "Edit time",
    pickTime: "Pick time",
    cancelCheck: "Undo",
    dailyGoal: (n: number) => (n === 1 ? "Once a day" : `${n} times a day`),
    streakDays: (n: number) => `${n}-day streak`,
    checkin: "Check in",
    done: "Done",
    edit: "Edit",
    save: "Save",
    cancel: "Cancel",
    remove: "Delete",
    removeAsk: (name: string) => `Delete “${name}” and all its check-ins? This cannot be undone.`,
    newHabit: "New habit",
    editHabit: "Edit habit",
    name: "Habit name, e.g. Read",
    goalOf: (name: string) => (name ? `Times a day for “${name}”` : "Times a day"),
    iconOf: "Icon",
    timesOfDay: "Check-in times",
    timeOf: (n: number) => `Time ${n}`,
    remindEarly: "Remind early",
    skipHoliday: "Skip holidays",
    leadOf: (n: number) => (n === 0 ? "On time" : `${n} min before`),
    skipHint: "When on, reminds only on working days — not weekends or public holidays",
    backfill: "Backfill before creation",
    backfillHint: "When on, dates before the habit was created become editable for catch-up. Off by default — off keeps those dates pale and read-only. Days 0 = all earlier dates, N = up to N days before creation.",
    backfillDays: "Backfill days (0 = all, N = N days)",
    monthDays: "This month",
    totalDays: "Total days",
    monthRate: "Month rate",
    curStreak: "Streak",
    monthAmount: "Month count",
    dailyTitle: "Daily count (times)",
    month: (y: number, m: number) => new Date(y, m, 1).toLocaleString(undefined, { month: "long", year: "numeric" }),
    yearMonth: (y: number, m: number) => new Date(y, m, 1).toLocaleString(undefined, { month: "long", year: "numeric" }),
    fullDate: (date: string) => {
      const [y, m, d] = date.split("-").map(Number);
      return new Date(y, m - 1, d).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
    },
    thisMonth: "This month",
    today: "Back to today",
    yearOf: (y: number) => `${y}`,
    pickMonth: "Tap a month to view its check-ins",
    weekdayOf: (i: number) => ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][i],
    prevMonth: "Previous month",
    nextMonth: "Next month",
    checkedAt: (time: string) => `Checked in · ${time}`,
    missedNote: (why: string) => `Missed · ${why}`,
    missPlaceholder: "Why did you miss it?",
    miss: "Missed",
    missTitle: "Incomplete check-ins",
    noNotes: "No incomplete records yet",
    autoMiss: "Not checked in",
    autoShort: "Incomplete",
    extraCheckin: "Extra check-in",
    tips: "Tap a date to view · tap the circle to check in / undo, tap the time to edit",
    emptyTitle: "Start with one habit",
    empty: "Tap “Add” to set a daily count and check-in times",
    colorTitle: "Habit color",
    buttonColor: "Button color",
    colorCustom: "Custom color",
    colorConfirm: "OK",
    pickColor: "Tap to pick a color",
    pickDates: "Select dates",
    datesHint: "No dates selected = every day. Tap a month name to select or clear it, tap a square to toggle a day.",
    datesSelected: (n: number) => `${n} day${n === 1 ? "" : "s"} selected`,
    clearDates: "Clear",
    everyDay: "Every day",
    inactiveDay: "Not checkable",
    unlimited: "Unlimited check-ins",
  },
};
const t = () => TEXT[nt.context.language];

let monthOffset = 0; // 0 = this month; drives the month squares on every habit card
/** Focused square per habit: clicking one habit's block never changes any other habit. */
const focusByHabit = new Map<string, string>();
const focusDate = (habit: Habit) => focusByHabit.get(habit.id) ?? day(new Date());
let yearView = false; // right-hand "2026年12月" toggles a full-year 12-month overview
/** Habit-specific month reached by clicking a month row in the year overview; other habits stay put. */
const monthByHabit = new Map<string, number>();
let noteAt: { id: string; date: string; slot: number } | null = null;
let timeEditAt: { id: string; date: string; slot: number } | null = null;
let timeOutsideHandler: ((e: MouseEvent) => void) | null = null;
const missesOpen = new Set<string>(); // habits whose "未打卡信息" strip is expanded
let editMode: "create" | "edit" = "create";
let editId: string | null = null;
let draftDates: string[] = [];
/** True while the editor's native color panel is open — clicks inside it must not close the editor. */
let customColorOpen = false;
/** Long-press drag sorting on a habit's icon/title. */
let dragState: { id: string; pointerId: number; startX: number; startY: number; timer: number; active: boolean; card: HTMLElement } | null = null;
let suppressHeadClick = false;

/** Keep each habit's own focus day number when the shown month changes. */
const syncFocusToMonth = () => {
  const dates = monthInfo().dates;
  const today = day(new Date());
  for (const h of state.habits) {
    const cur = focusByHabit.get(h.id);
    if (cur && dates.includes(cur)) continue;
    const sameDay = cur ? `${dates[0].slice(0, 7)}-${cur.slice(8)}` : "";
    focusByHabit.set(h.id, dates.includes(sameDay) ? sameDay : dates.includes(today) ? today : dates[0]);
  }
};
/** Reset every habit's focus to today (tapping the date title). */
const resetFocus = () => {
  focusByHabit.clear();
  const today = day(new Date());
  for (const h of state.habits) focusByHabit.set(h.id, today);
};
/** Leave the full-year overview and always put the header back on the current month. */
const exitYearView = () => {
  yearView = false;
  monthOffset = 0;
  monthByHabit.clear();
  noteAt = null;
  syncFocusToMonth();
  void draw();
};

/** Skip-holiday habits rest on weekends and public holidays: no check-in required that day. */
const restsOn = habitRestDay;
/** The calendar month currently shown by the habit-card block grids. */
const monthInfo = (offset = monthOffset) => {
  const base = new Date();
  const first = new Date(base.getFullYear(), base.getMonth() + offset, 1);
  const y = first.getFullYear();
  const m = first.getMonth();
  const startDay = state.weekStart === "mon" ? 1 : 0;
  const leading = (first.getDay() - startDay + 7) % 7;
  const daysIn = new Date(y, m + 1, 0).getDate();
  const dates = Array.from({ length: daysIn }, (_, i) => `${y}-${String(m + 1).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`);
  return { y, m, leading, daysIn, dates, startDay };
};
/** A habit may be viewing its own month after jumping from the year overview. */
const habitMonthInfo = (habit: Habit) => monthInfo(monthByHabit.get(habit.id) ?? monthOffset);
/** Jump only this habit from its year overview into the chosen month, keeping its focus day. */
function jumpHabitToMonth(habit: Habit, y: number, m: number, focusedDate?: string) {
  const now = new Date();
  const offset = (y - now.getFullYear()) * 12 + (m - now.getMonth());
  monthByHabit.set(habit.id, offset);
  const dates = monthInfo(offset).dates;
  const today = day(new Date());
  const cur = focusedDate ?? focusByHabit.get(habit.id);
  const sameDay = cur ? `${y}-${String(m + 1).padStart(2, "0")}-${cur.slice(8)}` : "";
  focusByHabit.set(habit.id, dates.includes(today) ? today : dates.includes(sameDay) ? sameDay : dates[dates.length - 1]);
  // When every habit has left the year overview, only the header returns to "YYYY年M月" of this
  // month; each habit keeps the month it jumped to.
  if (yearView && state.habits.length > 0 && state.habits.every((h) => monthByHabit.has(h.id))) {
    yearView = false;
    monthOffset = 0;
  }
  noteAt = null;
  void draw();
}
/** Column order (Sunday or Monday first) for the card block grids. */
const weekdayOrder = () => (state.weekStart === "mon" ? [1, 2, 3, 4, 5, 6, 0] : [0, 1, 2, 3, 4, 5, 6]);
const wdShort = (i: number) => nt.context.language === "zh"
  ? ["日", "一", "二", "三", "四", "五", "六"][i]
  : ["S", "M", "T", "W", "T", "F", "S"][i];

async function load() {
  await read();
  await syncAfterChange();
  await draw();
}

// ---------------- ICONS ----------------

function iconSvg(key: IconKey | string, path?: string) {
  const svg = svgEl("svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  const p = svgEl("path");
  p.setAttribute("d", path ?? ICON_PATHS[key as IconKey]);
  svg.append(p);
  return svg;
}

const STAT_ICON = {
  target: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
  bolt: "M13 2L4 14h7l-1 8 9-12h-7l1-8z",
  percent: "M19 5L5 19M6.5 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zm11 10a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  fire: ICON_PATHS.flame,
};

function symbol(habit: Habit, big = false) {
  const el = document.createElement("span");
  el.className = "symbol" + (big ? " big" : "");
  el.style.setProperty("--hc", habitColor(habit));
  el.append(iconSvg(validIcon(habit.icon, habit.name)));
  return el;
}

// ---------------- OVERVIEW ----------------

function drawHeader() {
  $("#title").textContent = t().fullDate(day(new Date()));
  $("#title").title = t().today;
  $("#new-label").textContent = t().add;
  const { y, m } = monthInfo();
  $("#period-label").textContent = yearView ? t().yearOf(y) : t().yearMonth(y, m);
  $("#period-label").setAttribute("title", yearView ? t().pickMonth : t().thisMonth);
  $<HTMLButtonElement>("#period-next").disabled = monthOffset >= 0;
}

/** Quiet one-line overview above the habit cards; the square matrix below is the navigation. */
function drawProgress() {
  const box = $("#progress");
  const todayCount = dayCount(day(new Date()));
  const streak = totals().streak;
  const bar = document.createElement("div");
  bar.className = "glance";
  const left = document.createElement("div");
  left.className = "glance-left";
  const label = document.createElement("span");
  label.textContent = t().todayCheck;
  const num = document.createElement("strong");
  num.textContent = todayCount.goal === 0 && state.habits.length ? t().restToday : `${todayCount.done} / ${todayCount.goal}`;
  left.append(label, num);
  bar.append(left);
  if (streak > 0) {
    const chain = document.createElement("span");
    chain.className = "glance-streak";
    chain.append(iconSvg("fire", STAT_ICON.fire), document.createTextNode(`${streak}${t().days}`));
    bar.append(chain);
  }
  box.replaceChildren(bar);
}

/** The check-in pills for the focused day, laid out in one horizontal row along the bottom. */
function cardSlotPills(habit: Habit, date: string) {
  const focused = document.activeElement instanceof HTMLElement ? document.activeElement.dataset.key : undefined;
  const wrap = document.createElement("div");
  wrap.className = "card-slots";
  if (habit.timed === false) wrap.append(...countPills(habit, date));
  else habit.slots.forEach((_, index) => wrap.append(slotPill(habit, index, date)));
  if (noteAt?.id === habit.id && noteAt.date === date)
    wrap.append(noteEditor(habit, noteAt.slot, date));
  if (focused) wrap.querySelector<HTMLElement>(`[data-key="${CSS.escape(focused)}"]`)?.focus();
  return wrap;
}

/** Count-only habits (no planned times): one next-up pill first, then completed pills newest-first.
 *  The tappable pill always stays in the first position; checked-in ones are renumbered 1..M
 *  whenever one is cancelled, so the sequence never has gaps. */
function countPills(habit: Habit, date: string) {
  const active = habitActiveOn(habit, date);
  const rest = restsOn(habit, date);
  const future = date > day(new Date());
  const doneSlots = active ? loggedSlots(habit.id, date) : [];
  const pills: HTMLElement[] = [];
  if (habit.unlimited || doneSlots.length < habit.goal) {
    const nextSlot = habit.unlimited
      ? doneSlots.length
      : Array.from({ length: habit.goal }, (_, s) => s).find((s) => !doneSlots.includes(s))!;
    const pill = document.createElement("div");
    pill.className = "pill" + (active ? "" : " inactive");
    pill.dataset.key = `pill:${habit.id}:${nextSlot}`;
    const circle = document.createElement("button");
    circle.className = "pill-circle";
    circle.dataset.key = `circle:${habit.id}:${nextSlot}`;
    circle.setAttribute("aria-pressed", "false");
    circle.setAttribute("aria-label", t().checkin);
    circle.disabled = future || !active;
    circle.addEventListener("click", () => void checkIn(habit.id, date, nextSlot).then(syncAfterChange));
    const plan = document.createElement("span");
    plan.className = "plan";
    plan.textContent = habit.unlimited ? t().nth(doneSlots.length + 1) : t().nthFraction(doneSlots.length + 1, habit.goal);
    pill.append(circle, plan);
    const tail = document.createElement("span");
    if (rest && active && !future) {
      tail.className = "result result-extra";
      tail.textContent = t().extraCheckin;
    } else {
      tail.className = "result result-ghost";
      tail.textContent = "00:00";
      tail.setAttribute("aria-hidden", "true");
    }
    pill.append(tail);
    pills.push(pill);
  }
  // Newest check-in first: with 3 completed check-ins the row reads "第4/N次 · 第3次 · 第2次 · 第1次".
  const displaySlots = [...doneSlots].reverse();
  for (const [i, slot] of displaySlots.entries()) {
    const pill = document.createElement("div");
    pill.className = "pill on";
    pill.dataset.key = `pill:${habit.id}:${slot}`;
    const circle = document.createElement("button");
    circle.className = "pill-circle";
    circle.dataset.key = `circle:${habit.id}:${slot}`;
    circle.setAttribute("aria-pressed", "true");
    circle.setAttribute("aria-label", t().cancelCheck);
    circle.append(checkSvg());
    circle.addEventListener("click", () => void checkIn(habit.id, date, slot).then(syncAfterChange));
    const plan = document.createElement("span");
    plan.className = "plan";
    plan.textContent = t().nth(displaySlots.length - i);
    pill.append(circle, plan);
    if (timeEditAt?.id === habit.id && timeEditAt.date === date && timeEditAt.slot === slot) {
      pill.append(timeEditor(habit, slot, date));
    } else {
      const result = document.createElement("button");
      result.className = "result result-btn";
      result.dataset.key = `time:${habit.id}:${slot}`;
      result.textContent = clock(loggedAt(habit.id, date, slot)!);
      result.title = t().editTime;
      result.addEventListener("click", () => { timeEditAt = { id: habit.id, date, slot }; void draw(); });
      pill.append(result);
    }
    pills.push(pill);
  }
  return pills;
}

/** The four stats moved out of the detail panel into the card where the check-in pills used to sit. */
function cardStats(habit: Habit, date: string) {
  const [y, m] = date.split("-").map(Number);
  const today = day(new Date());
  const inMonth = today.startsWith(`${y}-${String(m).padStart(2, "0")}-`);
  const ref = inMonth ? new Date(`${today}T12:00:00`) : new Date(y, m, 0, 12);
  const s = habitStats(habit, ref);
  const wrap = document.createElement("div");
  wrap.className = "card-stats";
  wrap.append(
    statCard("bolt", t().totalDays, String(s.totalDays), t().days, t().total),
    statCard("fire", t().curStreak, String(s.streak), t().days, t().curStreak),
    statCard("target", t().monthDays, String(s.monthDays), t().days, t().thisMonth),
    statCard("percent", t().monthRate, String(s.monthRate), "%", t().monthRate),
  );
  return wrap;
}

/** "未打卡信息" strip: horizontal chips mirroring the "未打卡记录" rows, hidden until shown. */
function cardMisses(habit: Habit, mi = monthInfo()) {
  const wrap = document.createElement("div");
  wrap.className = "card-misses";
  const notes = journalRows(habit);
  if (!notes.length) {
    const p = document.createElement("span");
    p.className = "muted";
    p.textContent = t().noNotes;
    wrap.append(p);
  }
  for (const n of notes) {
    const row = document.createElement("button");
    row.className = "miss-chip" + (n.auto ? " auto" : "");
    row.title = t().missTitle;
    const date = document.createElement("span");
    date.className = "miss-date";
    date.textContent = n.date.slice(5).replace("-", "/");
    const text = document.createElement("span");
    const label = habit.timed === false ? t().nth(n.slot + 1) : habit.slots[n.slot] ?? "";
    const content = n.text || (habitCount(habit, n.date).done === 0 ? t().autoMiss : t().autoShort);
    text.textContent = n.slot < 0 ? content : `${label} · ${content}`;
    row.append(date, text);
    // Tapping a miss chip only moves the focus and check-in pills to that day — never opens the input.
    row.addEventListener("click", () => {
      focusByHabit.set(habit.id, n.date);
      // Compact mode derives the week squares from this habit's focus day; no month jump needed.
      if (!state.simpleMode && !mi.dates.includes(n.date)) {
        const now = new Date();
        const [y, m] = n.date.split("-").map(Number);
        const offset = (y - now.getFullYear()) * 12 + (m - 1 - now.getMonth());
        if (monthByHabit.has(habit.id)) monthByHabit.set(habit.id, offset);
        else { monthOffset = offset; syncFocusToMonth(); }
      }
      noteAt = null;
      void draw();
    });
    wrap.append(row);
  }
  return wrap;
}

/** Resolve a CSS colour expression to RGB, then pick the theme foreground with the best contrast. */
function habitInk(hc: string) {
  const probe = document.createElement("span");
  const rgbOf = (expr: string) => {
    probe.style.color = expr;
    document.body.append(probe);
    const raw = getComputedStyle(probe).color;
    probe.remove();
    const parts = raw.match(/[\d.]+/g)?.map(Number) ?? [];
    if (parts.length < 3) return null;
    return parts.slice(0, 3).map((v) => (v > 1 ? v / 255 : v));
  };
  const lum = (rgb: number[]) => {
    const lin = rgb.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
  };
  const base = rgbOf(hc);
  if (!base) return "var(--nt-on-primary)";
  const L = lum(base);
  const ratio = (other: number[] | null) => other
    ? (Math.max(L, lum(other)) + 0.05) / (Math.min(L, lum(other)) + 0.05)
    : 0;
  return ratio(rgbOf("var(--nt-text)")) > ratio(rgbOf("var(--nt-on-primary)"))
    ? "var(--nt-text)"
    : "var(--nt-on-primary)";
}

/** Paint one day-square with the habit's completion state (shared by month and year views). */
function paintBlock(cell: HTMLElement, habit: Habit, date: string, today: string) {
  const c = habitCount(habit, date);
  const active = habitActiveOn(habit, date);
  const rest = restsOn(habit, date);
  const future = date > today;
  // Unlimited habits never "complete", so they always show a count (or ✗ when zero).
  const full = !habit.unlimited && active && !future && c.goal > 0 && c.done >= c.goal;
  const failed = !rest && blockFailed(habit, date, c.done, c.goal, today);
  cell.classList.add("block");
  // Rest-day squares (extra check-ins) stay hollow; completed scheduled days deepen as before.
  if (!active) cell.classList.add("inactive");
  else if (rest) cell.classList.add("rest");
  else if (future) cell.classList.add("future");
  else if (full) cell.classList.add("full");
  else if (c.done > 0) cell.classList.add("partial");
  else cell.classList.add("blank");
  if (active && !future) {
    if (full) cell.append(checkSvg());
    else if (failed) { cell.classList.add("failed"); cell.append(crossSvg()); }
    else if (c.done > 0) {
      const num = document.createElement("span");
      num.className = "block-num";
      num.textContent = String(c.done);
      cell.append(num);
    }
  }
  if (date === today) cell.classList.add("today");
  if (date === focusDate(habit)) cell.classList.add("chosen");
  cell.setAttribute("aria-label", `${date} ${!active ? t().inactiveDay : rest ? t().restDay : `${c.done}/${c.goal}`}`);
  cell.title = cell.getAttribute("aria-label")!;
}

/** Full-year 12-month overview: compact "month | squares" rows; clicking any row enters that month for this habit. */
function yearOverview(habit: Habit, y: number) {
  const wrap = document.createElement("div");
  wrap.className = "year-grid";
  const today = day(new Date());
  const startDay = state.weekStart === "mon" ? 1 : 0;
  for (let m = 0; m < 12; m++) {
    const row = document.createElement("button");
    row.className = "year-month";
    row.dataset.key = `ymonth:${habit.id}:${y}-${String(m + 1).padStart(2, "0")}`;
    row.title = state.simpleMode ? "" : t().pickMonth;
    const label = document.createElement("span");
    label.className = "ym-label";
    label.textContent = nt.context.language === "zh"
      ? `${m + 1}月`
      : new Date(y, m, 1).toLocaleString(undefined, { month: "short" });
    const grid = document.createElement("span");
    grid.className = "ym-blocks";
    const first = new Date(y, m, 1);
    const leading = (first.getDay() - startDay + 7) % 7;
    for (let i = 0; i < leading; i++) {
      const pad = document.createElement("span");
      pad.className = "outside";
      grid.append(pad);
    }
    const daysIn = new Date(y, m + 1, 0).getDate();
    for (let d = 1; d <= daysIn; d++) {
      const date = `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const cell = document.createElement("span");
      paintBlock(cell, habit, date, today);
      cell.dataset.date = date;
      grid.append(cell);
    }
    // Compact mode shows only the current week, so year squares are preview-only: any tap exits.
    // Full mode jumps to this habit's month; clicking a square focuses that day too.
    row.addEventListener("click", (e) => {
      if (state.simpleMode) { exitYearView(); return; }
      const hit = (e.target as HTMLElement).closest<HTMLElement>(".block")?.dataset.date;
      jumpHabitToMonth(habit, y, m, hit ? hit : undefined);
    });
    row.append(label, grid);
    wrap.append(row);
  }
  return wrap;
}

/** Long horizontal habit card: icon+title top-left, month squares right, stats + check-in pills below. */
function drawMatrix() {
  const box = $("#matrix");
  if (!state.habits.length) {
    const empty = document.createElement("div");
    empty.className = "empty";
    const s = document.createElement("span");
    s.className = "symbol";
    s.dataset.hue = "3";
    s.append(iconSvg("sprout"));
    const h = document.createElement("h2");
    h.textContent = t().emptyTitle;
    const p = document.createElement("p");
    p.textContent = t().empty;
    const btn = document.createElement("button");
    btn.className = "accent";
    btn.textContent = `＋ ${t().add}`;
    btn.addEventListener("click", () => openEditor("create"));
    empty.append(s, h, p, btn);
    box.replaceChildren(empty);
    return;
  }

  const globalMi = monthInfo();
  const today = day(new Date());
  const compact = state.simpleMode;
  box.replaceChildren(
    ...state.habits.map((habit) => {
      const jumped = monthByHabit.has(habit.id);
      const mi = jumped ? habitMonthInfo(habit) : globalMi;
      const dates = mi.dates;
      const focus = compact
        ? (focusByHabit.has(habit.id) ? focusDate(habit) : today)
        : (dates.includes(focusDate(habit)) ? focusDate(habit) : (dates.includes(today) ? today : dates[0]));
      focusByHabit.set(habit.id, focus);
      // Compact mode shows the week of this habit's focused day, so a miss record can move it.
      const shownDates = compact ? week(weekStart(new Date(`${focus}T12:00:00`))) : dates;
      const card = document.createElement("article");
      card.className = "habit-card" + (compact ? " compact" : "") + (yearView && !jumped ? " year-mode" : "");
      card.dataset.id = habit.id;
      card.dataset.hue = String(habitColorIndex(habit));
      const hc = habitColor(habit);
      card.style.setProperty("--hc", hc);
      card.style.setProperty("--hc-on", habitInk(hc));

      // Top-left: icon + name, vertically centered. Tap to edit; long-press to reorder.
      const head = document.createElement("button");
      head.className = "pick";
      head.title = t().edit;
      head.append(symbol(habit));
      const name = document.createElement("strong");
      name.className = "who";
      name.textContent = habit.name;
      head.append(name);
      head.addEventListener("click", () => { if (!suppressHeadClick) openEditor("edit", habit); });
      head.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        const st = { id: habit.id, pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, timer: 0, active: false, card };
        st.timer = window.setTimeout(() => {
          if (dragState !== st) return;
          st.active = true;
          card.classList.add("dragging");
          suppressHeadClick = true;
          window.getSelection()?.removeAllRanges();
        }, 450);
        dragState = st;
      });

      if (yearView && !jumped) {
        card.append(head, yearOverview(habit, globalMi.y));
        return card;
      }

      // Right half: the current week in compact mode, or every day of the shown month otherwise.
      const right = document.createElement("div");
      right.className = "card-right";
      const wd = document.createElement("div");
      wd.className = "wd-head";
      wd.append(...weekdayOrder().map((i) => {
        const s = document.createElement("span");
        s.textContent = wdShort(i);
        return s;
      }));

      const grid = document.createElement("div");
      grid.className = "strip month-strip";
      grid.style.setProperty("--cols", "7");
      for (let i = 0; i < (compact ? 0 : mi.leading); i++) {
        const pad = document.createElement("span");
        pad.className = "outside";
        grid.append(pad);
      }
      for (const date of shownDates) {
        const cell = document.createElement("button");
        paintBlock(cell, habit, date, today);
        cell.dataset.key = `block:${habit.id}:${date}`;
        cell.addEventListener("click", () => {
          focusByHabit.set(habit.id, date);
          noteAt = null;
          void draw().then(() => {
            document.querySelector<HTMLElement>(`[data-key="block:${CSS.escape(habit.id)}:${CSS.escape(date)}"]`)?.focus();
          });
        });
        grid.append(cell);
      }
      right.append(wd, grid);

      card.append(head, right);
      if (!compact) card.append(cardStats(habit, focus));
      card.append(cardSlotPills(habit, focus));
      if (missesOpen.has(habit.id)) card.append(cardMisses(habit, mi));
      // Tapping blank space: save & close the note editor if open, otherwise toggle "未打卡信息".
      card.addEventListener("click", (e) => {
        if ((e.target as HTMLElement).closest("button, input, textarea, select")) return;
        if (noteAt?.id === habit.id) {
          const { date: nd, slot } = noteAt;
          const input = card.querySelector<HTMLInputElement>(".note-input");
          noteAt = null;
          void note(habit.id, nd, slot, input?.value.trim() || null).then(syncAfterChange).then(() => void draw());
        } else {
          if (missesOpen.has(habit.id)) missesOpen.delete(habit.id);
          else missesOpen.add(habit.id);
          void draw();
        }
      });
      return card;
    }),
  );
}

function checkSvg() {
  const svg = svgEl("svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "3");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  const p = svgEl("path");
  p.setAttribute("d", "M5 12.5l4.5 4.5L19 7");
  svg.append(p);
  return svg;
}

function crossSvg() {
  const svg = svgEl("svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2.8");
  svg.setAttribute("stroke-linecap", "round");
  const p = svgEl("path");
  p.setAttribute("d", "M6 6l12 12M18 6L6 18");
  svg.append(p);
  return svg;
}

/** A day that should show ✗: a past day with zero check-ins, or today once its last slot is overdue. */
function blockFailed(habit: Habit, date: string, done: number, goal: number, today: string) {
  if (!habitActiveOn(habit, date)) return false;
  if (restsOn(habit, date) || date > today) return false;
  if (goal > 0 && done >= goal) return false;
  if (date < today) return done === 0;
  const last = habit.goal - 1;
  return hasMiss(habit.id, date, last) || isOverdue(habit, date, last);
}

// ---------------- DETAIL ----------------

function statCard(kind: keyof typeof STAT_ICON, label: string, value: string, unit: string, title: string) {
  const card = document.createElement("div");
  card.className = "stat";
  card.title = title;
  const top = document.createElement("div");
  top.append(iconSvg(kind, STAT_ICON[kind]), document.createTextNode(label));
  const val = document.createElement("div");
  val.className = "val";
  const num = document.createElement("strong");
  num.textContent = value;
  const u = document.createElement("small");
  u.textContent = unit;
  val.append(num, u);
  card.append(top, val);
  return card;
}

/** A check-in slot: a leading circle (check in / undo) + the plan label (tap to edit recorded time). */
function slotPill(habit: Habit, index: number, date: string) {
  const at = loggedAt(habit.id, date, index);
  const forgotten = hasMiss(habit.id, date, index);
  const missed = missNote(habit.id, date, index) ?? "";
  const rest = restsOn(habit, date);
  const overdue = at === undefined && !forgotten && isOverdue(habit, date, index);
  const future = date > day(new Date());
  const active = habitActiveOn(habit, date);
  const checked = active && at !== undefined;

  const pill = document.createElement("div");
  pill.className = "pill";
  pill.dataset.key = `pill:${habit.id}:${index}`;
  if (checked) pill.classList.add("on");
  else if (!rest && (forgotten || overdue)) pill.classList.add("missed");
  if (!active) pill.classList.add("inactive");

  // leading circle: tap to check in, or undo a completed check-in
  const circle = document.createElement("button");
  circle.className = "pill-circle";
  circle.dataset.key = `circle:${habit.id}:${index}`;
  circle.setAttribute("aria-pressed", String(checked));
  circle.setAttribute("aria-label", checked ? t().cancelCheck : t().checkin);
  if (checked) circle.append(checkSvg());
  circle.disabled = future || !active;
  circle.addEventListener("click", () => void checkIn(habit.id, date, index).then(syncAfterChange));
  pill.append(circle);

  // plan label: fixed time, or "No.N" when the habit has no planned times
  const label = habit.timed === false ? t().nth(index + 1) : habit.slots[index] ?? "08:00";
  const plan = document.createElement("span");
  plan.className = "plan";
  plan.textContent = label;
  pill.append(plan);

  if (timeEditAt?.id === habit.id && timeEditAt.date === date && timeEditAt.slot === index) {
    pill.append(timeEditor(habit, index, date));
  } else if (checked) {
    // recorded time: tap to edit (like editing a reminder time)
    const result = document.createElement("button");
    result.className = "result result-btn";
    result.dataset.key = `time:${habit.id}:${index}`;
    result.textContent = clock(at!);
    result.title = t().editTime;
    result.addEventListener("click", () => { timeEditAt = { id: habit.id, date, slot: index }; void draw(); });
    pill.append(result);
  } else if (!future && active && !rest && (forgotten || overdue)) {
    // In the recorded-time position: "未打卡"/"缺卡" (or custom note); rest days never show this.
    const result = document.createElement("button");
    result.className = "result result-miss";
    result.dataset.key = `miss:${habit.id}:${index}`;
    result.textContent = missed || (habitCount(habit, date).done === 0 ? t().autoMiss : t().autoShort);
    result.title = t().missTitle;
    result.addEventListener("click", () => {
      // Tapping the same "未打卡" again closes the editor without saving.
      noteAt = noteAt?.id === habit.id && noteAt.date === date && noteAt.slot === index
        ? null
        : { id: habit.id, date, slot: index };
      void draw();
    });
    pill.append(result);
  } else if (rest && active && !future) {
    // Only active skipped days (weekends / holidays / unselected dates) offer an "额外打卡".
    // Days before the habit existed stay blank and untappable unless backfill is enabled.
    const tag = document.createElement("span");
    tag.className = "result result-extra";
    tag.textContent = t().extraCheckin;
    pill.append(tag);
  } else {
    // Invisible spacer: keep an unfinished pill as wide as a checked-in one (which shows a time).
    const ghost = document.createElement("span");
    ghost.className = "result result-ghost";
    ghost.textContent = "00:00";
    ghost.setAttribute("aria-hidden", "true");
    pill.append(ghost);
  }
  return pill;
}

/** Accepts `5:30`, `05:30`, `5.30`, `5。30` etc. and returns a padded HH:MM, or null. */
function parseClockInput(raw: string) {
  const m = raw.trim().match(/^(\d{1,2})[:.：。](\d{1,2})$/);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2].padStart(2, "0"));
  if (!Number.isFinite(h) || !Number.isFinite(min) || h > 23 || min > 59) return null;
  return `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
}

function timeEditor(habit: Habit, index: number, date: string) {
  const wrap = document.createElement("span");
  wrap.className = "time-editor";
  // A plain text field keeps the value and the Save/Cancel buttons visible. The clock button
  // opens the native time picker on demand (via showPicker) and copies its choice back here —
  // the user gets point-and-pick without an overlay covering the whole row.
  const input = document.createElement("input");
  input.type = "text";
  input.inputMode = "numeric";
  input.className = "time-input mini";
  input.value = clock(loggedAt(habit.id, date, index) ?? Date.now());
  input.placeholder = "HH:MM";
  input.dataset.key = `timeedit:${habit.id}:${index}`;

  // A real <input type="time"> sits transparently on top of the clock icon, so tapping it opens
  // the platform picker in one go (showPicker where supported, the control's own picker otherwise).
  const native = document.createElement("input");
  native.type = "time";
  native.className = "time-picker-native";
  native.value = /^\d{2}:\d{2}$/.test(input.value) ? input.value : "08:00";
  native.setAttribute("aria-label", t().pickTime);
  native.title = t().pickTime;
  const copyBack = () => {
    if (/^\d{2}:\d{2}$/.test(native.value)) input.value = native.value;
  };
  native.addEventListener("input", copyBack);
  native.addEventListener("change", copyBack);
  native.addEventListener("click", () => {
    try { native.showPicker(); } catch { /* keep the control's built-in picker */ }
  });

  const pick = document.createElement("span");
  pick.className = "time-pick";
  pick.append(iconSvg("clock", ICON_PATHS.clock), native);

  const save = document.createElement("button");
  save.className = "text-btn";
  save.textContent = t().save;
  const cancel = document.createElement("button");
  cancel.className = "text-btn";
  cancel.textContent = t().cancel;
  const close = () => {
    if (timeOutsideHandler) { document.removeEventListener("pointerdown", timeOutsideHandler, true); timeOutsideHandler = null; }
    timeEditAt = null;
    void draw();
  };
  const apply = () => {
    const raw = input.value.trim();
    const value = parseClockInput(raw) ?? raw;
    void setLoggedAt(habit.id, date, index, value).then(syncAfterChange).then(close);
  };
  save.addEventListener("click", apply);
  cancel.addEventListener("click", close);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.isComposing) apply();
    if (e.key === "Escape") close();
  });
  wrap.append(input, pick, save, cancel);
  // Register on the next turn so the click that opened the editor doesn't immediately close it.
  // Leaving the editor by tapping outside saves the current value (including one just picked from
  // the clock picker) instead of throwing it away.
  setTimeout(() => {
    if (timeOutsideHandler) document.removeEventListener("pointerdown", timeOutsideHandler, true);
    timeOutsideHandler = (e: MouseEvent) => {
      if (wrap.contains(e.target as Node)) return;
      // Defer one turn so a native picker's change event can copy its value back first.
      setTimeout(apply, 0);
    };
    document.addEventListener("pointerdown", timeOutsideHandler, true);
  }, 0);
  return wrap;
}

function noteEditor(habit: Habit, index: number, date: string) {
  const wrap = document.createElement("div");
  wrap.className = "note-editor";
  const input = document.createElement("input");
  input.className = "note-input";
  input.maxLength = 200;
  input.placeholder = t().missPlaceholder;
  input.value = missNote(habit.id, date, index) ?? "";
  input.dataset.key = `note:${habit.id}:${index}`;
  // No save/cancel buttons: tap blank space to save & close, tap "未打卡" again to discard, Enter to save.
  input.addEventListener("keydown", (e) => {
    if (e.isComposing) return;
    if (e.key === "Enter") {
      noteAt = null;
      void note(habit.id, date, index, input.value.trim() || null).then(syncAfterChange).then(() => void draw());
    } else if (e.key === "Escape") {
      noteAt = null;
      void draw();
    }
  });
  wrap.append(input);
  return wrap;
}

type JournalRow = { date: string; slot: number; text: string; auto: boolean };

/**
 * Rows for "未打卡记录": the notes the user wrote, plus the ones implied by the data — a timed
 * slot past its time and still unchecked, or a count-only habit whose past day never reached its
 * goal (settled once the day is over). Both clear themselves when the check-in is filled in, so
 * the list always mirrors what is actually still missing.
 */
function journalRows(habit: Habit): JournalRow[] {
  const rows: JournalRow[] = [];
  for (const [key, text] of state.misses) {
    const [id, date, slot] = key.split("|");
    if (id === habit.id && typeof text === "string" && !restsOn(habit, date))
      rows.push({ date, slot: Number(slot), text, auto: false });
  }
  const noted = new Set(rows.map((r) => `${r.date}|${r.slot}`));
  const notedDays = new Set(rows.map((r) => r.date));
  const today = day(new Date());
  const created = day(new Date(habit.added));
  let auto = 0;
  for (let cursor = new Date(`${today}T12:00:00`); auto < 200; cursor = plus(cursor, -1)) {
    const date = day(cursor);
    if (date < created) break;
    if (!habitActiveOn(habit, date)) continue;
    if (restsOn(habit, date)) continue; // rest day / unselected date: not a miss
    if (habit.timed === false) {
      if (date === today) continue; // settled at midnight: only finished days count as missed
      if (notedDays.has(date)) continue;
      const c = habitCount(habit, date);
      if (c.done >= c.goal) continue;
      rows.push({ date, slot: -1, text: c.done === 0 ? t().autoMiss : t().autoShort, auto: true });
      auto++;
    } else {
      for (let s = 0; s < habit.goal; s++) {
        if (noted.has(`${date}|${s}`) || !isOverdue(habit, date, s)) continue;
        // Nothing checked in that day = 未打卡; some checked in but not all = 缺卡.
        const text = habitCount(habit, date).done === 0 ? t().autoMiss : t().autoShort;
        rows.push({ date, slot: s, text, auto: true });
        auto++;
      }
    }
  }
  rows.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.slot - b.slot));
  return rows;
}

function field(label: string) {
  const p = document.createElement("p");
  p.textContent = label;
  return p;
}

/** Resolve any CSS color expression to a #rrggbb for a native color control. */
function resolveHex(value: string | undefined) {
  const probe = document.createElement("span");
  probe.style.color = value || "var(--nt-primary)";
  probe.style.display = "none";
  document.body.append(probe);
  const rgb = getComputedStyle(probe).color;
  probe.remove();
  const m = rgb.match(/(\d+)\D+(\d+)\D+(\d+)/);
  return m ? "#" + m.slice(1).map((x) => Number(x).toString(16).padStart(2, "0")).join("") : undefined;
}

let pickerColor: string | undefined;
let headerCustomChosen = false;
/** Paints the preset dots plus the custom swatch's outer selection ring; returns true if custom is chosen. */
function paintColorPresets(
  box: HTMLElement,
  chosen: string | undefined,
  onPick: (value: string) => void,
  custom?: HTMLInputElement,
  customSelected = false,
) {
  const lang = nt.context.language;
  const hexChosen = chosen ? resolveHex(chosen) : undefined;
  // Collapse presets that resolve to the same colour in the active theme (e.g. primary == success).
  const seen = new Set<string>();
  const unique = HABIT_COLOR_PRESETS.filter((p) => {
    const hex = resolveHex(p.value);
    if (!hex || seen.has(hex)) return false;
    seen.add(hex);
    return true;
  });
  let matched = false;
  box.replaceChildren(...unique.map((p) => {
    const b = document.createElement("button");
    b.className = "color-dot";
    b.style.setProperty("--sw", p.value);
    b.setAttribute("aria-label", lang === "en" ? p.en : p.zh);
    b.title = lang === "en" ? p.en : p.zh;
    const pressed = !customSelected && Boolean(hexChosen && resolveHex(p.value) === hexChosen);
    if (pressed) matched = true;
    b.setAttribute("aria-pressed", String(pressed));
    b.addEventListener("click", () => onPick(p.value));
    return b;
  }));
  const isCustom = customSelected || Boolean(chosen && hexChosen && !matched);
  if (custom) {
    custom.setAttribute("aria-pressed", String(isCustom));
    custom.classList.toggle("selected", isCustom);
  }
  return isCustom;
}

function paintAddButton() {
  $("#newHabit").style.setProperty("--add-color", state.buttonColor || "var(--accent)");
  $("#new-swatch").title = t().pickColor;
}

function openColorPicker() {
  pickerColor = state.buttonColor;
  headerCustomChosen = false;
  $("#color-title").textContent = t().buttonColor;
  $("#color-confirm").textContent = t().colorConfirm;
  const custom = $<HTMLInputElement>("#color-custom");
  custom.title = t().colorCustom;
  custom.setAttribute("aria-label", t().colorCustom);
  const hex = resolveHex(pickerColor);
  if (hex) custom.value = hex;
  const presets = $("#color-presets");
  const paint = () => paintColorPresets(presets, pickerColor, (v) => {
    pickerColor = v; headerCustomChosen = false; paint();
  }, custom, headerCustomChosen);
  // Clicking the custom swatch marks it selected right away and shows the native color panel.
  custom.onclick = () => { pickerColor = custom.value; headerCustomChosen = true; paint(); custom.focus(); };
  custom.oninput = () => { pickerColor = custom.value; headerCustomChosen = true; paint(); };
  paint();
  $<HTMLDialogElement>("#colorPicker").showModal();
}

/** Year calendar of numbered day squares: month label toggles the whole month, a square toggles one day. */
function openDatePicker(initial: string[], done: (dates: string[]) => void) {
  const dialog = $<HTMLDialogElement>("#datePicker");
  const chosen = new Set(initial);
  const now = new Date();
  let year = initial[0] ? Number(initial[0].slice(0, 4)) : now.getFullYear();
  $("#date-title").textContent = t().pickDates;
  $("#date-hint").textContent = t().datesHint;
  $("#dates-cancel").textContent = t().cancel;
  $("#dates-clear").textContent = t().clearDates;
  $("#dates-confirm").textContent = t().colorConfirm;
  const grid = $("#date-months");
  const count = $("#date-count");
  const startDay = state.weekStart === "mon" ? 1 : 0;
  const wdOrder = state.weekStart === "mon" ? [1, 2, 3, 4, 5, 6, 0] : [0, 1, 2, 3, 4, 5, 6];
  const wdShort = nt.context.language === "zh"
    ? ["日", "一", "二", "三", "四", "五", "六"]
    : ["S", "M", "T", "W", "T", "F", "S"];

  const today = day(new Date());
  $("#date-year").title = t().today;
  const paint = () => {
    $("#date-year").textContent = `${year}年`;
    count.textContent = t().datesSelected(chosen.size);
    const cards: HTMLElement[] = [];
    for (let m = 0; m < 12; m++) {
      const card = document.createElement("div");
      card.className = "date-month";
      const label = document.createElement("button");
      label.className = "dm-label";
      label.textContent = nt.context.language === "zh" ? `${m + 1}月` : new Date(year, m, 1).toLocaleString(undefined, { month: "short" });
      const daysIn = new Date(year, m + 1, 0).getDate();
      const dates = Array.from({ length: daysIn }, (_, i) => `${year}-${String(m + 1).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`);
      const all = dates.every((d) => chosen.has(d));
      label.setAttribute("aria-pressed", String(all));
      label.title = all ? t().clearDates : t().pickDates;
      label.addEventListener("click", () => {
        for (const d of dates) { if (all) chosen.delete(d); else chosen.add(d); }
        paint();
      });
      const wd = document.createElement("div");
      wd.className = "dm-wd";
      wd.append(...wdOrder.map((i) => {
        const s = document.createElement("span");
        s.textContent = wdShort[i];
        return s;
      }));
      const squares = document.createElement("div");
      squares.className = "dm-days";
      const first = new Date(year, m, 1);
      const leading = (first.getDay() - startDay + 7) % 7;
      for (let i = 0; i < leading; i++) {
        const pad = document.createElement("span");
        pad.className = "outside";
        squares.append(pad);
      }
      for (let d = 1; d <= daysIn; d++) {
        const date = dates[d - 1];
        const b = document.createElement("button");
        b.className = "dm-day" + (date === today ? " today" : "");
        b.textContent = String(d);
        b.dataset.date = date;
        if (date === today) b.title = t().today;
        b.setAttribute("aria-pressed", String(chosen.has(date)));
        b.addEventListener("click", () => {
          if (chosen.has(date)) chosen.delete(date); else chosen.add(date);
          paint();
        });
        squares.append(b);
      }
      card.append(label, wd, squares);
      cards.push(card);
    }
    grid.replaceChildren(...cards);
  };
  paint();
  dialog.showModal();

  const close = () => dialog.close();
  const confirm = () => { close(); done(Array.from(chosen).sort()); };
  $("#date-prev").onclick = () => { year--; paint(); };
  $("#date-next").onclick = () => { year++; paint(); };
  $("#date-year").onclick = () => { year = now.getFullYear(); paint(); };
  $("#dates-clear").onclick = () => { chosen.clear(); paint(); };
  $("#dates-cancel").onclick = close;
  $("#dates-confirm").onclick = confirm;
  // Tapping anywhere outside the date dialog saves the current selection and leaves the picker.
  dialog.onclick = (e) => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) confirm();
  };
}

function openEditor(mode: "create" | "edit", habit?: Habit) {
  editMode = mode;
  editId = mode === "edit" && habit ? habit.id : null;
  const dialog = $<HTMLDialogElement>("#editor");
  $("#edit-title").textContent = mode === "create" ? t().newHabit : t().editHabit;
  $("#cancel").textContent = "×";
  $("#remove").textContent = t().remove;
  $("#remove").hidden = mode === "create";
  $("#save").textContent = t().save;
  $("#fields").replaceChildren();

  const draft: Habit = habit
    ? { ...habit, slots: [...habit.slots] }
    : { id: "", name: "", goal: 2, slots: defaultSlots(2), added: Date.now(), icon: "check", timed: true, lead: 0, skipHoliday: false };

  draftDates = draft.dates ? [...draft.dates] : [];
  const fields = $("#fields");
  const name = document.createElement("input");
  name.maxLength = 40;
  name.placeholder = t().name;
  name.value = draft.name;
  name.dataset.key = "name";
  fields.append(name);

  fields.append(field(t().goalOf(draft.name)));
  const times = document.createElement("div");
  times.className = "options";
  times.dataset.key = "times";
  // 1–5 quick counts, "6+" arbitrary count (inherited from the old "7+"), "∞" unlimited,
  // and the calendar button for custom execution dates.
  let unlimitedGoal = draft.unlimited === true;
  let customGoalActive = !unlimitedGoal && draft.goal > 6;
  let timedBeforeInfinite = draft.timed !== false;
  const paintTimes = () => {
    times.replaceChildren();
    for (let n = 1; n <= 5; n++) {
      const b = document.createElement("button");
      b.textContent = String(n);
      b.dataset.goal = String(n);
      b.setAttribute("aria-pressed", String(!unlimitedGoal && !customGoalActive && n === draft.goal));
      b.addEventListener("click", () => {
        restoreTimed();
        customGoalActive = false;
        setGoal(n);
      });
      times.append(b);
    }
    const numberWrap = document.createElement("button");
    numberWrap.className = "goal-number-wrap";
    numberWrap.dataset.key = "goal-plus";
    numberWrap.setAttribute("aria-label", t().goalOf(""));
    numberWrap.setAttribute("aria-pressed", String(!unlimitedGoal && customGoalActive));
    const num = document.createElement("input");
    num.type = "number";
    num.className = "goal-number";
    num.min = "1";
    num.max = "99";
    num.dataset.key = "goal-number";
    num.value = !unlimitedGoal && draft.goal > 6 ? String(draft.goal) : "";
    num.placeholder = "6+";
    num.addEventListener("click", (e) => { e.stopPropagation(); activateCustom(); });
    num.addEventListener("input", () => {
      const n = Number(num.value);
      if (n >= 1 && n <= 99) {
        unlimitedGoal = false;
        customGoalActive = true;
        setGoal(n, false);
      }
    });
    numberWrap.addEventListener("click", activateCustom);
    numberWrap.append(num);
    times.append(numberWrap);

    const inf = document.createElement("button");
    inf.className = "goal-infinite";
    inf.dataset.key = "infinite";
    inf.textContent = "∞";
    inf.title = t().unlimited;
    inf.setAttribute("aria-label", t().unlimited);
    inf.setAttribute("aria-pressed", String(unlimitedGoal));
    inf.addEventListener("click", () => {
      if (!unlimitedGoal) timedBeforeInfinite = draft.timed !== false;
      unlimitedGoal = true;
      customGoalActive = false;
      draft.timed = false;
      paintTimes();
      paintTimedVisibility();
    });
    times.append(inf);

    const cal = document.createElement("button");
    cal.className = "goal-calendar";
    cal.dataset.key = "calendar";
    cal.append(iconSvg("calendar"));
    cal.setAttribute("aria-label", t().pickDates);
    cal.title = t().pickDates;
    cal.setAttribute("aria-pressed", String(Boolean(draft.dates?.length)));
    cal.addEventListener("click", () => {
      openDatePicker(draftDates, (picked) => {
        draftDates = picked;
        draft.dates = picked.length ? picked : undefined;
        paintTimes();
      });
    });
    times.append(cal);
  };
  const activateCustom = () => {
    restoreTimed();
    customGoalActive = true;
    paintTimes();
    times.querySelector<HTMLInputElement>("[data-key='goal-number']")?.focus();
  };
  const restoreTimed = () => {
    if (unlimitedGoal) draft.timed = timedBeforeInfinite;
    unlimitedGoal = false;
    paintTimedVisibility();
  };
  const setGoal = (n: number, repaint = true) => {
    draft.goal = n;
    while (draft.slots.length < n) draft.slots.push(defaultSlots(n)[draft.slots.length] ?? "08:00");
    draft.slots = draft.slots.slice(0, n);
    if (repaint) paintTimes();
    paintSlotInputs();
  };
  paintTimes();
  fields.append(times);

  fields.append(field(t().iconOf));
  const symbols = document.createElement("div");
  symbols.className = "options symbols";
  symbols.dataset.key = "symbols";
  let chosenIcon = validIcon(draft.icon, draft.name);
  const paintSymbols = () => {
    symbols.replaceChildren(
      ...ICONS.map((key) => {
        const b = document.createElement("button");
        b.dataset.choice = key;
        b.setAttribute("aria-pressed", String(key === chosenIcon));
        b.append(iconSvg(key));
        b.addEventListener("click", () => { chosenIcon = key; paintSymbols(); });
        return b;
      }),
    );
  };
  paintSymbols();
  fields.append(symbols);

  // Color: preset accents + a custom color wheel, defaulting to the chosen next-habit color.
  fields.append(field(t().colorTitle));
  const colors = document.createElement("div");
  colors.className = "color-presets";
  colors.dataset.key = "colors";
  const presetRow = document.createElement("div");
  presetRow.className = "color-presets";
  let chosenColor: string | undefined = draft.color;
  let customChosen = false;
  // Keep one custom input element across repaints so the native color panel never loses its target.
  const custom = document.createElement("input");
  custom.type = "color";
  custom.className = "color-dot custom";
  custom.title = t().colorCustom;
  custom.setAttribute("aria-label", t().colorCustom);
  const hex0 = resolveHex(chosenColor);
  if (hex0) custom.value = hex0;
  const paintColors = () => {
    colors.dataset.color = chosenColor ?? "";
    paintColorPresets(presetRow, chosenColor, (v) => {
      chosenColor = v; customChosen = false; paintColors();
    }, custom, customChosen);
    const hex = resolveHex(chosenColor);
    if (hex && custom.value !== hex) custom.value = hex;
  };
  custom.addEventListener("click", () => {
    customColorOpen = true;
    customChosen = true;
    chosenColor = custom.value;
    paintColors();
    custom.focus();
  });
  custom.addEventListener("input", () => { customChosen = true; chosenColor = custom.value; paintColors(); });
  custom.addEventListener("change", () => { customColorOpen = false; customChosen = true; chosenColor = custom.value; paintColors(); });
  custom.addEventListener("blur", () => { setTimeout(() => { customColorOpen = false; }, 300); });
  paintColors();
  colors.append(presetRow, custom);
  fields.append(colors);

  // Planned-time switch: off = count-only habit (no times, no reminders).
  const timedRow = document.createElement("label");
  timedRow.className = "switch-row";
  const timed = document.createElement("input");
  timed.type = "checkbox";
  timed.dataset.key = "timed";
  timed.checked = draft.timed !== false;
  const timedText = document.createElement("span");
  timedText.textContent = t().withTime;
  timedRow.append(timed, timedText);
  fields.append(timedRow);
  const timedHint = document.createElement("p");
  timedHint.className = "hint";
  timedHint.textContent = t().timeHint;
  fields.append(timedHint);

  const timedBlock = document.createElement("div");
  timedBlock.dataset.key = "timed-block";
  timedBlock.hidden = !timed.checked;
  timedBlock.append(field(t().timesOfDay));
  const slotInputs = document.createElement("div");
  slotInputs.className = "time-list";
  slotInputs.dataset.key = "slots";
  const paintSlotInputs = () => {
    slotInputs.replaceChildren(
      ...draft.slots.map((slot, i) => {
        const input = document.createElement("input");
        input.type = "time";
        input.className = "time-input";
        input.value = slot;
        input.setAttribute("aria-label", t().timeOf(i + 1));
        input.addEventListener("change", () => { draft.slots[i] = input.value; });
        return input;
      }),
    );
  };
  paintSlotInputs();
  timedBlock.append(slotInputs);
  timedBlock.append(field(t().remindEarly));
  const lead = document.createElement("select");
  lead.className = "select";
  lead.dataset.key = "lead";
  lead.append(...LEAD_OPTIONS.map((n) => new Option(t().leadOf(n), String(n))));
  lead.value = String(habitLead(draft));
  timedBlock.append(lead);

  const skipRow = document.createElement("label");
  skipRow.className = "switch-row";
  const skip = document.createElement("input");
  skip.type = "checkbox";
  skip.dataset.key = "skip";
  skip.checked = habitSkipHoliday(draft);
  const skipText = document.createElement("span");
  skipText.textContent = t().skipHoliday;
  skipRow.append(skip, skipText);
  timedBlock.append(skipRow);
  const hint = document.createElement("p");
  hint.className = "hint";
  hint.textContent = t().skipHint;
  timedBlock.append(hint);
  fields.append(timedBlock);

  // The ∞ goal has no planned times: hide the whole time-setting section in that mode.
  const paintTimedVisibility = () => {
    timedRow.hidden = unlimitedGoal;
    timedHint.hidden = unlimitedGoal;
    timedBlock.hidden = unlimitedGoal || !timed.checked;
  };
  paintTimedVisibility();
  timed.addEventListener("change", () => { timedBlock.hidden = !timed.checked; });

  // Backfill switch: allow catching up on days before the habit was created. Off by default.
  const backRow = document.createElement("label");
  backRow.className = "switch-row";
  const back = document.createElement("input");
  back.type = "checkbox";
  back.dataset.key = "backfill";
  back.checked = draft.backfill === true;
  const backText = document.createElement("span");
  backText.textContent = t().backfill;
  backRow.append(back, backText);
  fields.append(backRow);

  const backBlock = document.createElement("div");
  backBlock.dataset.key = "backfill-block";
  backBlock.hidden = !back.checked;
  const backDaysWrap = document.createElement("label");
  backDaysWrap.className = "backfill-days";
  const backDaysText = document.createElement("span");
  backDaysText.textContent = t().backfillDays;
  const backDays = document.createElement("input");
  backDays.type = "number";
  backDays.min = "0";
  backDays.dataset.key = "backfill-days";
  backDays.value = String(draft.backfillDays ?? 0);
  backDaysWrap.append(backDaysText, backDays);
  backBlock.append(backDaysWrap);
  const backHint = document.createElement("p");
  backHint.className = "hint";
  backHint.textContent = t().backfillHint;
  backBlock.append(backHint);
  fields.append(backBlock);
  back.addEventListener("change", () => { backBlock.hidden = !back.checked; });

  dialog.showModal();
  name.focus();
}

async function saveEditor() {
  const fields = $("#fields");
  const value = (key: string) => fields.querySelector<HTMLInputElement | HTMLSelectElement>(`[data-key="${key}"]`)?.value ?? "";
  const name = value("name").trim();
  if (!name) {
    fields.querySelector<HTMLInputElement>("[data-key='name']")?.focus();
    return;
  }
  const unlimited = fields.querySelector("[data-key='infinite']")?.getAttribute("aria-pressed") === "true";
  const numVal = Number(fields.querySelector<HTMLInputElement>("[data-key='goal-number']")?.value);
  const quickGoal = Number((fields.querySelector("[data-key='times'] button[data-goal][aria-pressed='true']") as HTMLElement)?.dataset.goal ?? 0);
  const goal = unlimited ? 6 : (numVal >= 1 && numVal <= 99 ? numVal : quickGoal || 6);
  const slots = Array.from(fields.querySelectorAll<HTMLInputElement>("[data-key='slots'] input")).map((i) => i.value);
  while (slots.length < goal) slots.push(defaultSlots(goal)[slots.length] ?? "08:00");
  const icon = (fields.querySelector("[data-key='symbols'] button[aria-pressed='true']") as HTMLElement)?.dataset.choice ?? "check";
  const timed = unlimited ? false : (fields.querySelector<HTMLInputElement>("[data-key='timed']")?.checked ?? true);
  const lead = timed ? Number(value("lead")) : 0;
  const skipHoliday = timed ? (fields.querySelector<HTMLInputElement>("[data-key='skip']")?.checked ?? false) : false;
  const backfill = fields.querySelector<HTMLInputElement>("[data-key='backfill']")?.checked ?? false;
  const rawDays = Number(value("backfill-days"));
  const backfillDays = Number.isFinite(rawDays) && rawDays >= 0 ? Math.floor(rawDays) : 0;
  const color = fields.querySelector<HTMLElement>("[data-key='colors']")?.dataset.color || undefined;
  const datesKey = fields.querySelector<HTMLElement>("[data-key='calendar']")?.getAttribute("aria-pressed") === "true";
  const dates = datesKey ? draftDates : undefined;

  const id = editMode === "edit" && editId ? editId : newId();
  const existing = state.habits.find((h) => h.id === id);
  await nt.storage.set(habitKey(id), {
    name,
    goal,
    slots: slots.slice(0, goal),
    added: existing?.added ?? Date.now(),
    icon,
    timed,
    lead,
    skipHoliday,
    backfill,
    backfillDays,
    unlimited,
    ...(color ? { color } : {}),
    ...(dates?.length ? { dates } : {}),
  });
  $<HTMLDialogElement>("#editor").close();
  await read();
  await syncAfterChange();
  await draw();
}

async function removeEditor() {
  const habit = state.habits.find((h) => h.id === editId);
  if (!habit || !(await nt.ui.confirm(t().removeAsk(habit.name)))) return;
  await nt.storage.remove(habitKey(habit.id));
  $<HTMLDialogElement>("#editor").close();
  await read();
  await tidy(40);
  await syncAfterChange();
  await draw();
}

// ---------------- DRAW / EVENTS ----------------

/** Pulls remote holiday data for the years on screen before drawing skipped-holiday blanks. */
function ensureHolidayData() {
  if (!state.habits.some(habitSkipHoliday)) return;
  const dates = monthInfo().dates;
  if (dates.every(yearReady)) return;
  void ensureYears(dates).then(() => void draw()).catch(() => {});
}

async function draw() {
  ensureHolidayData();
  drawAtMidnight(() => void draw());
  drawHeader();
  paintAddButton();
  drawProgress();
  drawMatrix();
}

// The 新增 button is a translucent outline pill; clicking the swatch opens the color dialog.
$("#new-swatch").addEventListener("click", (e) => { e.stopPropagation(); openColorPicker(); });
$("#newHabit").addEventListener("click", () => openEditor("create"));
const paint = () => paintColorPresets($("#color-presets"), pickerColor, (v) => {
  pickerColor = v; headerCustomChosen = false; paint();
}, $<HTMLInputElement>("#color-custom"), headerCustomChosen);
$("#color-cancel").addEventListener("click", () => $<HTMLDialogElement>("#colorPicker").close());
$("#color-confirm").addEventListener("click", () => {
  void setButtonColor(pickerColor).then(() => { paintAddButton(); void draw(); });
  $<HTMLDialogElement>("#colorPicker").close();
});
const stepPeriod = (delta: number) => {
  monthOffset += delta * (yearView ? 12 : 1);
  if (monthOffset > 0) monthOffset = 0;
  monthByHabit.clear();
  noteAt = null;
  syncFocusToMonth();
  void draw();
};
$("#period-prev").addEventListener("click", () => stepPeriod(-1));
$("#period-next").addEventListener("click", () => stepPeriod(1));
$("#period-label").addEventListener("click", () => {
  if (yearView) exitYearView();
  else { yearView = true; monthByHabit.clear(); noteAt = null; void draw(); }
});
$("#title").addEventListener("click", () => {
  yearView = false;
  monthOffset = 0;
  monthByHabit.clear();
  noteAt = null;
  resetFocus();
  void draw();
});

// In the year overview, tapping blank space (outside any month row / edit head) returns to the month view.
$("#matrix").addEventListener("click", (e) => {
  if (!yearView) return;
  if ((e.target as HTMLElement).closest("button, input, .pick")) return;
  exitYearView();
});

// Long-press drag sorting on a habit's icon/title.
window.addEventListener("pointermove", (e) => {
  const st = dragState;
  if (!st || st.pointerId !== e.pointerId) return;
  if (!st.active) {
    if (Math.hypot(e.clientX - st.startX, e.clientY - st.startY) > 8) {
      clearTimeout(st.timer);
      dragState = null;
    }
    return;
  }
  e.preventDefault();
  const cards = [...$("#matrix").querySelectorAll<HTMLElement>(".habit-card")];
  const target = cards.find((c) => {
    const r = c.getBoundingClientRect();
    return e.clientY >= r.top && e.clientY <= r.bottom;
  });
  if (target && target !== st.card) {
    const r = target.getBoundingClientRect();
    const after = e.clientY > r.top + r.height / 2;
    $("#matrix").insertBefore(st.card, after ? target.nextSibling : target);
  }
});
const endSort = (e: PointerEvent) => {
  const st = dragState;
  if (!st || st.pointerId !== e.pointerId) return;
  clearTimeout(st.timer);
  if (st.active) {
    st.card.classList.remove("dragging");
    const ids = [...$("#matrix").querySelectorAll<HTMLElement>(".habit-card")].map((c) => c.dataset.id!);
    void setOrder(ids).then(() => draw());
    setTimeout(() => { suppressHeadClick = false; }, 0);
  }
  dragState = null;
};
window.addEventListener("pointerup", endSort);
window.addEventListener("pointercancel", endSort);
$("#save").addEventListener("click", () => void saveEditor());
$("#cancel").addEventListener("click", () => $<HTMLDialogElement>("#editor").close());
$("#remove").addEventListener("click", () => void removeEditor());
// Clicking outside the edit dialog (its backdrop) closes it, but never while the native
// color picker is open: its panel sits outside the dialog's bounding box.
$<HTMLDialogElement>("#editor").addEventListener("click", (e) => {
  if (customColorOpen || $<HTMLDialogElement>("#datePicker").open) return;
  const dialog = e.currentTarget as HTMLDialogElement;
  const r = dialog.getBoundingClientRect();
  if (e.target === dialog && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) {
    dialog.close();
  }
});
$<HTMLDialogElement>("#editor").addEventListener("close", () => { customColorOpen = false; });

nt.on("data", () => void load());
// Phones get a narrow layout; tag the root so CSS can tighten the week head for them only.
const markLayout = () => {
  document.documentElement.dataset.layout = nt.context.layout;
};
markLayout();
nt.on("context", () => {
  markLayout();
  void draw();
});
void load().then(() => tidy(10));

// Keep overdue marks and the "未打卡记录" list in step with the clock while the page stays open.
// Skipped while a field has focus so typing isn't interrupted by a redraw.
setInterval(() => {
  const el = document.activeElement;
  if (el instanceof HTMLElement && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT")) return;
  void draw();
}, 60 * 1000);
