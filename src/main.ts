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
  habitCount,
  habitKey,
  habitLead,
  habitSkipHoliday,
  habitStats,
  habitStreak,
  hasMiss,
  isOverdue,
  isWorkday,
  loggedAt,
  missNote,
  newId,
  note,
  plus,
  read,
  setLoggedAt,
  state,
  tidy,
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
    week: "本周",
    total: "累计",
    totalLabel: "总打卡",
    streakLabel: "持续",
    days: "天",
    times: "次",
    nth: (n: number) => `第 ${n} 次`,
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
    tips: "点日期查看当天打卡 · 点圆圈打卡或取消，点时间可修改",
    emptyTitle: "从一个小习惯开始",
    empty: "点右上角“新增”，设定每天次数和打卡时间",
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
    week: "Week",
    total: "Total",
    totalLabel: "Total",
    streakLabel: "Streak",
    days: "d",
    times: "×",
    nth: (n: number) => `No. ${n}`,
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
    tips: "Tap a date to view · tap the circle to check in / undo, tap the time to edit",
    emptyTitle: "Start with one habit",
    empty: "Tap “Add” to set a daily count and check-in times",
  },
};
const t = () => TEXT[nt.context.language];

let periodBack = 0; // 0 = current week window; +1 = one week earlier
let detailId: string | null = null;
let detailDate: string = day(new Date());
let monthOffset = 0; // 0 = this month
let noteAt: { id: string; date: string; slot: number } | null = null;
let timeEditAt: { id: string; date: string; slot: number } | null = null;
let timeOutsideHandler: ((e: MouseEvent) => void) | null = null;
let editMode: "create" | "edit" = "create";
let editId: string | null = null;

const periodStart = () => weekStart(plus(new Date(), -periodBack * 7));
const periodDays = () => week(periodStart());
const findHabit = () => state.habits.find((h) => h.id === detailId);
/** Skip-holiday habits rest on weekends and public holidays: no check-in required that day. */
const restsOn = (habit: Habit, date: string) => habitSkipHoliday(habit) && !isWorkday(date);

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

function symbol(habit: Habit, index: number, big = false) {
  const el = document.createElement("span");
  el.className = `symbol shade${index % 5}` + (big ? " big" : "");
  el.append(iconSvg(validIcon(habit.icon, habit.name)));
  return el;
}

function ring(pct: number) {
  const i = document.createElement("i");
  i.className = "ring";
  i.style.setProperty("--pct", `${Math.max(0, Math.min(100, pct))}%`);
  return i;
}

// ---------------- OVERVIEW ----------------

function drawHeader() {
  $("#title").textContent = t().fullDate(day(new Date()));
  $("#new-label").textContent = t().add;
  const dates = periodDays();
  $("#period-label").textContent = periodBack === 0 ? t().recent : t().weekOf(dates[0].slice(5), dates[6].slice(5));
  $<HTMLButtonElement>("#period-next").disabled = periodBack <= 0;
}

function drawProgress() {
  const box = $("#progress");
  // Overall progress counts habits, not slots: a habit only counts once all its slots are done.
  const todayCount = dayCount(day(new Date()));
  const dates = periodDays();
  const today = day(new Date());

  const grid = document.createElement("div");
  grid.className = "matrix weekhead";

  const summary = document.createElement("div");
  summary.className = "summary";
  const strong = document.createElement("strong");
  strong.textContent = String(todayCount.done);
  const small = document.createElement("small");
  small.textContent = ` / ${todayCount.goal}`;
  strong.append(small);
  summary.append(document.createTextNode(t().todayCheck + " "), strong);
  grid.append(summary);

  for (const date of dates) {
    const d = new Date(`${date}T12:00:00`);
    const cell = document.createElement("div");
    cell.className = "dayhead";
    if (date === today) cell.classList.add("today");
    if (date === detailDate) cell.classList.add("chosen");
    const label = document.createElement("span");
    label.textContent = ["日", "一", "二", "三", "四", "五", "六"][d.getDay()];
    const num = document.createElement("b");
    num.textContent = String(d.getDate());
    const c = dayCount(date);
    cell.append(label, num, ring(c.goal ? (c.done / c.goal) * 100 : 0));
    cell.addEventListener("click", () => {
      detailDate = date;
      if (!detailId && state.habits.length) detailId = state.habits[0].id;
      void draw();
    });
    grid.append(cell);
  }
  box.replaceChildren(grid);
}

function drawMatrix() {
  const box = $("#matrix");
  if (!state.habits.length) {
    const empty = document.createElement("div");
    empty.className = "empty";
    const s = document.createElement("span");
    s.className = "symbol shade3";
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

  const dates = periodDays();
  const today = day(new Date());
  box.replaceChildren(
    ...state.habits.map((habit, i) => {
      const row = document.createElement("article");
      row.className = "matrix habit";
      if (habit.id === detailId) row.classList.add("chosen");

      const pick = document.createElement("button");
      pick.className = "pick";
      pick.append(symbol(habit, i));
      const who = document.createElement("span");
      who.className = "who";
      const name = document.createElement("strong");
      name.textContent = habit.name;
      const byline = document.createElement("span");
      byline.className = "byline";
      const todayC = habitCount(habit, day(new Date()));
      const goal = document.createElement("span");
      goal.className = "goal" + (todayC.goal && todayC.done >= todayC.goal ? " met" : "");
      goal.textContent = restsOn(habit, today)
        ? t().restToday
        : `${t().todayShort} ${todayC.done}/${todayC.goal}`;
      const total = document.createElement("span");
      total.className = "total";
      total.append(iconSvg("bolt", STAT_ICON.bolt), document.createTextNode(`${t().totalLabel} ${habitTotal(habit)}${t().days}`));
      const chain = document.createElement("span");
      chain.className = "chain";
      chain.append(iconSvg("fire", STAT_ICON.fire), document.createTextNode(`${t().streakLabel} ${habitStreak(habit)}${t().days}`));
      byline.append(goal, total, chain);
      who.append(name, byline);
      pick.append(who);
      const toggleDetail = () => {
        if (detailId === habit.id && !$("#detail").hidden) {
          detailId = null; // same habit again: collapse the detail
        } else {
          detailId = habit.id;
          if (detailDate < dates[0] || detailDate > dates[6]) detailDate = today;
        }
        noteAt = null;
        void draw();
      };
      pick.addEventListener("click", toggleDetail);
      // On phones the day cells leave an empty grid cell bottom-left; tapping the card's blank
      // space should open/close the detail just like tapping the name.
      row.addEventListener("click", (e) => {
        if ((e.target as HTMLElement).closest("button")) return;
        toggleDetail();
      });
      row.append(pick);

      for (const date of dates) {
        const c = habitCount(habit, date);
        const cell = document.createElement("button");
        cell.className = "tick";
        const future = date > today;
        if (date === today) cell.classList.add("today");
        if (date === detailDate && habit.id === detailId) cell.classList.add("chosen");
        const num = document.createElement("span");
        num.textContent = String(new Date(`${date}T12:00:00`).getDate());
        // A habit that skips holidays shows these days blank — no ring drawn underneath.
        const off = habitSkipHoliday(habit) && !isWorkday(date);
        if (off) {
          cell.classList.add("holiday");
          cell.disabled = true;
          cell.append(num);
          cell.setAttribute("aria-label", `${habit.name} ${date} ${t().skipHoliday}`);
          row.append(cell);
          continue;
        }
        const dot = document.createElement("i");
        const seg = segmentBackground(habit, date, c.done, c.goal);
        dot.style.setProperty("--seg", seg.background);
        const full = seg.active && c.goal > 0 && c.done >= c.goal;
        if (full) {
          dot.classList.add("full");
          dot.append(checkSvg());
        } else if (seg.bad) dot.classList.add("bad");
        cell.append(num, dot);
        cell.disabled = future || !seg.active;
        cell.setAttribute("aria-label", `${habit.name} ${date} ${c.done}/${c.goal}`);
        cell.addEventListener("click", () => {
          detailId = habit.id;
          detailDate = date;
          monthOffset = 0;
          noteAt = null;
          void draw();
        });
        row.append(cell);
      }
      return row;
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

function habitTotal(habit: Habit) {
  let days = 0;
  for (const [key, at] of state.logs) {
    if (typeof at === "number" && key.startsWith(`${habit.id}|`)) days++;
  }
  const seen = new Set<string>();
  for (const [key, at] of state.logs) {
    if (typeof at === "number" && key.startsWith(`${habit.id}|`)) seen.add(key.split("|")[1]);
  }
  return seen.size;
}

// ---------------- DETAIL ----------------

function statCard(kind: keyof typeof STAT_ICON, label: string, value: string, unit: string, title: string) {
  const card = document.createElement("div");
  card.className = "stat";
  card.title = title;
  const top = document.createElement("div");
  top.append(iconSvg(kind, STAT_ICON[kind]), document.createTextNode(label));
  const num = document.createElement("strong");
  num.textContent = value;
  const u = document.createElement("small");
  u.textContent = unit;
  card.append(top, num, u);
  return card;
}

function drawDetail() {
  const box = $("#detail");
  const habit = findHabit();
  if (!habit) {
    box.hidden = true;
    box.replaceChildren();
    return;
  }
  box.hidden = false;
  const body = document.createElement("div");
  body.className = "detail-body";

  // head
  const head = document.createElement("header");
  head.className = "detailhead";
  const idx = state.habits.indexOf(habit);
  head.append(symbol(habit, idx, true));
  const heading = document.createElement("div");
  heading.className = "heading";
  const h2 = document.createElement("h2");
  h2.textContent = habit.name;
  const sub = document.createElement("small");
  const streak = habitStreak(habit);
  sub.textContent = `${t().dailyGoal(habit.goal)} · ${streak ? t().streakDays(streak) : ""}`.trim().replace(/ · $/, "");
  heading.append(h2, sub);
  const editBtn = document.createElement("button");
  editBtn.className = "icon-btn";
  editBtn.setAttribute("aria-label", t().edit);
  editBtn.title = t().edit;
  editBtn.append(iconSvg("pen", ICON_PATHS.pen));
  editBtn.addEventListener("click", () => openEditor("edit", habit));
  head.append(heading, editBtn);
  body.append(head);

  // 1. slots for the viewed day
  body.append(slotsBox(habit, detailDate));

  // 2. missed records (manual notes + overdue/unfinished auto rows)
  body.append(journalBox(habit));

  // 3. month calendar
  body.append(calendarBox(habit));

  // 4. stats
  const s = habitStats(habit);
  const stats = document.createElement("section");
  stats.className = "stats";
  stats.append(
    statCard("target", t().monthDays, String(s.monthDays), t().days, t().thisMonth),
    statCard("bolt", t().totalDays, String(s.totalDays), t().days, t().total),
    statCard("percent", t().monthRate, String(s.monthRate), "%", t().monthRate),
    statCard("fire", t().curStreak, String(s.streak), t().days, t().curStreak),
  );
  body.append(stats);

  box.replaceChildren(body);
}

function slotsBox(habit: Habit, date: string) {
  const sec = document.createElement("section");
  sec.className = "box slots";
  const header = document.createElement("header");
  const h3 = document.createElement("h3");
  h3.textContent = date === day(new Date())
    ? restsOn(habit, date) ? t().restTodayTitle : t().todayCheck
    : t().checkin;
  const streakChip = document.createElement("span");
  streakChip.className = "chip";
  const st = habitStreak(habit);
  streakChip.textContent = st > 0 ? t().streakDays(st) : "";
  streakChip.hidden = st === 0;
  header.append(h3, streakChip);
  sec.append(header);

  const focused = document.activeElement instanceof HTMLElement ? document.activeElement.dataset.key : undefined;
  const active = habitActiveOn(habit, date);
  const list = document.createElement("div");
  list.className = "slot-list";
  habit.slots.forEach((_, index) => {
    const item = document.createElement("div");
    item.className = "slot-item";
    item.append(slotPill(habit, index, date));
    if (date <= day(new Date())) item.append(missButton(habit, index, date, active));
    list.append(item);
    if (noteAt?.id === habit.id && noteAt.date === date && noteAt.slot === index)
      list.append(noteEditor(habit, index, date));
  });
  sec.append(list);
  if (focused) list.querySelector<HTMLElement>(`[data-key="${CSS.escape(focused)}"]`)?.focus();
  return sec;
}

/** A check-in slot: a leading circle (check in / undo) + the plan label (tap to edit recorded time). */
function slotPill(habit: Habit, index: number, date: string) {
  const at = loggedAt(habit.id, date, index);
  const forgotten = hasMiss(habit.id, date, index);
  const missed = missNote(habit.id, date, index) ?? "";
  const overdue = at === undefined && !forgotten && isOverdue(habit, date, index);
  const future = date > day(new Date());
  const active = habitActiveOn(habit, date);

  const pill = document.createElement("div");
  pill.className = "pill";
  pill.dataset.key = `pill:${habit.id}:${index}`;
  if (at !== undefined) pill.classList.add("on");
  else if (forgotten || overdue) pill.classList.add("missed");
  if (!active) pill.classList.add("inactive");

  // leading circle: tap to check in, or undo a completed check-in
  const circle = document.createElement("button");
  circle.className = "pill-circle";
  circle.dataset.key = `circle:${habit.id}:${index}`;
  circle.setAttribute("aria-pressed", String(at !== undefined));
  circle.setAttribute("aria-label", at !== undefined ? t().cancelCheck : t().checkin);
  if (at !== undefined) circle.append(checkSvg());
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
  } else if (at !== undefined) {
    // recorded time: tap to edit (like editing a reminder time)
    const result = document.createElement("button");
    result.className = "result result-btn";
    result.dataset.key = `time:${habit.id}:${index}`;
    result.textContent = clock(at);
    result.title = t().editTime;
    result.addEventListener("click", () => { timeEditAt = { id: habit.id, date, slot: index }; void draw(); });
    pill.append(result);
  } else if (forgotten && missed) {
    const result = document.createElement("span");
    result.className = "result";
    result.textContent = missed;
    pill.append(result);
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

function missButton(habit: Habit, index: number, date: string, active = true) {
  const b = document.createElement("button");
  b.className = "text-btn";
  b.textContent = hasMiss(habit.id, date, index) ? t().edit : t().miss;
  b.disabled = !active;
  b.addEventListener("click", () => {
    noteAt = noteAt?.id === habit.id && noteAt.date === date && noteAt.slot === index
      ? null
      : { id: habit.id, date, slot: index };
    void draw();
  });
  return b;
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
  const save = document.createElement("button");
  save.className = "accent small";
  save.textContent = t().save;
  const cancel = document.createElement("button");
  cancel.className = "text-btn";
  cancel.textContent = t().cancel;
  const close = () => { noteAt = null; void draw(); };
  const apply = () => void note(habit.id, date, index, input.value).then(syncAfterChange).then(close);
  save.addEventListener("click", apply);
  cancel.addEventListener("click", close);
  input.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.isComposing) apply(); });
  wrap.append(input, save, cancel);
  return wrap;
}

/**
 * Hollow segmented ring for one habit/day: a pale hollow circle split into `goal` arcs.
 * done arcs use primary, overdue/missed arcs use the same error red as a forgotten note,
 * pending arcs stay soft. A radial cut-out keeps the middle hollow (no split disc), so a
 * fully-met day is a complete hollow ring with a check mark in the centre.
 * Inactive days (before creation without backfill) render uniformly pale and never mark red.
 */
function segmentBackground(habit: Habit, date: string, done: number, goal: number) {
  const n = Math.max(1, goal);
  const step = 100 / n;
  const active = habitActiveOn(habit, date);
  const full = active && goal > 0 && done >= goal;
  const stops: string[] = [];
  let bad = false;
  if (full) {
    // A completed day is one unbroken hollow ring — no gaps between segments.
    stops.push("var(--nt-primary) 0% 100%");
  } else {
    for (let i = 0; i < n; i++) {
      // Check each slot on its own: slots can be ticked out of order, so a "first N done"
      // count would paint the wrong segments and hide overdue ones.
      const doneSlot = active && loggedAt(habit.id, date, i) !== undefined;
      const overdue = active && !doneSlot && (hasMiss(habit.id, date, i) || isOverdue(habit, date, i));
      if (overdue) bad = true;
      const color = doneSlot ? "var(--nt-primary)" : overdue ? "var(--nt-error)" : "var(--soft)";
      const from = (i * step).toFixed(2);
      const to = (i * step + step * 0.84).toFixed(2);
      const next = ((i + 1) * step).toFixed(2);
      stops.push(`${color} ${from}% ${to}%`, `transparent ${to}% ${next}%`);
    }
  }
  // The hollow center is punched out by a CSS mask (see style.css), so it stays transparent on
  // every theme instead of painting an opaque disc that clashes with glass or custom themes.
  const background = `conic-gradient(${stops.join(",")})`;
  return { background, bad, active };
}

/**
 * Reference-plugin month cell: the day number on top, a round dot below it (pale when empty,
 * solid with a check when fully met). On top of that, the dot is a conic-gradient split into
 * `goal` segments so a partially-met day shows how many of the N check-ins are done. Any slot
 * that is overdue and unchecked marks its segment with the "forgotten" colour.
 */
function ringCell(habit: Habit, date: string, d: number, today: string) {
  const c = habitCount(habit, date);
  const cell = document.createElement("button");
  cell.className = "month-tick";
  cell.setAttribute("aria-label", `${date} ${c.done}/${c.goal}`);
  const num = document.createElement("span");
  num.className = "month-num";
  num.textContent = String(d);
  cell.append(num);
  if (date === today) cell.classList.add("today");
  if (date === detailDate) cell.classList.add("chosen");

  // A habit that skips holidays draws no ring on these days — only the day number stays.
  if (habitSkipHoliday(habit) && !isWorkday(date)) {
    cell.classList.add("holiday");
    cell.addEventListener("click", () => {});
    return cell;
  }

  const dot = document.createElement("i");
  dot.className = "month-dot";
  const seg = segmentBackground(habit, date, c.done, c.goal);
  dot.style.setProperty("--seg", seg.background);
  const full = seg.active && c.goal > 0 && c.done >= c.goal;
  if (full) {
    dot.classList.add("full");
    dot.append(checkSvg());
  } else if (seg.bad) {
    dot.classList.add("bad");
  }
  cell.append(dot);

  const inactive = !seg.active;
  if (date > today || inactive) cell.classList.add("future");
  cell.addEventListener("click", () => {
    if (date > today || inactive) return;
    detailDate = date;
    monthOffset = 0;
    noteAt = null;
    timeEditAt = null;
    void draw();
  });
  return cell;
}

function calendarBox(habit: Habit) {
  const sec = document.createElement("section");
  sec.className = "box calendar";
  const header = document.createElement("header");
  const prev = document.createElement("button");
  prev.className = "nav-btn";
  prev.setAttribute("aria-label", t().prevMonth);
  prev.textContent = "‹";
  prev.addEventListener("click", () => { monthOffset--; void draw(); });
  const label = document.createElement("button");
  label.className = "month";
  label.textContent = t().thisMonth;
  label.addEventListener("click", () => { monthOffset = 0; void draw(); });
  const next = document.createElement("button");
  next.className = "nav-btn";
  next.setAttribute("aria-label", t().nextMonth);
  next.textContent = "›";
  next.disabled = monthOffset >= 0;
  next.addEventListener("click", () => { if (monthOffset < 0) { monthOffset++; void draw(); } });
  header.append(prev, label, next);
  sec.append(header);

  const base = new Date();
  const first = new Date(base.getFullYear(), base.getMonth() + monthOffset, 1);
  const y = first.getFullYear();
  const m = first.getMonth();
  label.textContent = t().yearMonth(y, m);

  const grid = document.createElement("div");
  grid.className = "monthGrid";
  // Column order follows the first-day-of-week preference (Sunday first by default).
  const order = state.weekStart === "mon" ? [1, 2, 3, 4, 5, 6, 0] : [0, 1, 2, 3, 4, 5, 6];
  grid.append(...order.map((i) => {
    const s = document.createElement("span");
    s.textContent = t().weekdayOf(i);
    return s;
  }));
  const startDay = state.weekStart === "mon" ? 1 : 0;
  const leading = (first.getDay() - startDay + 7) % 7;
  const daysIn = new Date(y, m + 1, 0).getDate();
  const today = day(new Date());
  for (let i = 0; i < leading; i++) {
    const s = document.createElement("span");
    s.className = "outside";
    grid.append(s);
  }
  for (let d = 1; d <= daysIn; d++) {
    const date = `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    grid.append(ringCell(habit, date, d, today));
  }
  sec.append(grid);

  const legend = document.createElement("div");
  legend.className = "legend";
  legend.textContent = t().tips;
  sec.append(legend);
  return sec;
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
    if (id === habit.id && typeof text === "string") rows.push({ date, slot: Number(slot), text, auto: false });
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
    if (habitSkipHoliday(habit) && !isWorkday(date)) continue; // skipped holiday: not a miss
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

function journalBox(habit: Habit) {
  const sec = document.createElement("section");
  sec.className = "box journal";
  const header = document.createElement("header");
  const h3 = document.createElement("h3");
  h3.textContent = t().missTitle;
  header.append(h3);
  sec.append(header);

  const entries = document.createElement("div");
  entries.className = "journal-list";
  const notes = journalRows(habit);
  if (!notes.length) {
    const p = document.createElement("p");
    p.className = "muted";
    p.textContent = t().noNotes;
    entries.append(p);
  } else {
    for (const n of notes) {
      const row = document.createElement("button");
      row.className = "entry" + (n.auto ? " auto" : "");
      row.setAttribute("aria-label", n.date);
      const date = document.createElement("span");
      date.textContent = n.date.slice(5).replace("-", "/");
      const text = document.createElement("span");
      text.className = "note";
      const label = habit.timed === false ? t().nth(n.slot + 1) : habit.slots[n.slot] ?? "";
      text.textContent = n.slot < 0 ? n.text : `${label} · ${n.text}`;
      row.append(date, text);
      row.addEventListener("click", () => {
        detailDate = n.date;
        monthOffset = 0;
        void draw();
      });
      entries.append(row);
    }
  }
  sec.append(entries);
  return sec;
}

// ---------------- EDIT DIALOG ----------------

function field(label: string) {
  const p = document.createElement("p");
  p.textContent = label;
  return p;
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
  // 1–7 are quick buttons; the 8th slot is a number input for any positive integer, same size.
  const paintTimes = () => {
    times.replaceChildren();
    for (let n = 1; n <= 7; n++) {
      const b = document.createElement("button");
      b.textContent = String(n);
      b.setAttribute("aria-pressed", String(n === draft.goal));
      b.addEventListener("click", () => setGoal(n));
      times.append(b);
    }
    const numberWrap = document.createElement("button");
    numberWrap.className = "goal-number-wrap";
    numberWrap.setAttribute("aria-label", t().goalOf(""));
    const num = document.createElement("input");
    num.type = "number";
    num.className = "goal-number";
    num.min = "1";
    num.max = "99";
    num.dataset.key = "goal-number";
    num.value = draft.goal > 7 ? String(draft.goal) : "";
    num.placeholder = "8+";
    num.setAttribute("aria-pressed", String(draft.goal > 7));
    num.addEventListener("click", (e) => e.stopPropagation());
    num.addEventListener("input", () => {
      const n = Number(num.value);
      if (n >= 1 && n <= 99) setGoal(n, false);
    });
    numberWrap.append(num);
    times.append(numberWrap);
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
  const numVal = Number(fields.querySelector<HTMLInputElement>("[data-key='goal-number']")?.value);
  const quickGoal = Number((fields.querySelector("[data-key='times'] button[aria-pressed='true']") as HTMLElement)?.textContent ?? 0);
  const goal = numVal >= 1 && numVal <= 99 ? numVal : quickGoal || 1;
  const slots = Array.from(fields.querySelectorAll<HTMLInputElement>("[data-key='slots'] input")).map((i) => i.value);
  while (slots.length < goal) slots.push(defaultSlots(goal)[slots.length] ?? "08:00");
  const icon = (fields.querySelector("[data-key='symbols'] button[aria-pressed='true']") as HTMLElement)?.dataset.choice ?? "check";
  const timed = fields.querySelector<HTMLInputElement>("[data-key='timed']")?.checked ?? true;
  const lead = timed ? Number(value("lead")) : 0;
  const skipHoliday = timed ? (fields.querySelector<HTMLInputElement>("[data-key='skip']")?.checked ?? false) : false;
  const backfill = fields.querySelector<HTMLInputElement>("[data-key='backfill']")?.checked ?? false;
  const rawDays = Number(value("backfill-days"));
  const backfillDays = Number.isFinite(rawDays) && rawDays >= 0 ? Math.floor(rawDays) : 0;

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
  });
  if (editMode === "create") detailId = id;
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
  if (detailId === habit.id) detailId = null;
  await read();
  await tidy(40);
  await syncAfterChange();
  await draw();
}

// ---------------- DRAW / EVENTS ----------------

/** Pulls remote holiday data for the years on screen before drawing skipped-holiday blanks. */
function ensureHolidayData() {
  if (!state.habits.some(habitSkipHoliday)) return;
  const base = new Date();
  const first = new Date(base.getFullYear(), base.getMonth() + monthOffset, 1);
  const y = first.getFullYear();
  const m = first.getMonth();
  const days = new Date(y, m + 1, 0).getDate();
  const dates = [
    ...periodDays(),
    ...Array.from({ length: days }, (_, i) => day(new Date(y, m, i + 1, 12))),
  ];
  if (dates.every(yearReady)) return;
  void ensureYears(dates).then(() => void draw()).catch(() => {});
}

async function draw() {
  ensureHolidayData();
  drawAtMidnight(() => void draw());
  drawHeader();
  drawProgress();
  drawMatrix();
  drawDetail();
}

$("#newHabit").addEventListener("click", () => openEditor("create"));
$("#period-prev").addEventListener("click", () => { periodBack++; detailDate = periodDays()[6]; void draw(); });
$("#period-next").addEventListener("click", () => { if (periodBack > 0) { periodBack--; detailDate = periodDays()[6]; void draw(); } });
$("#period-label").addEventListener("click", () => { periodBack = 0; detailDate = day(new Date()); void draw(); });
$("#save").addEventListener("click", () => void saveEditor());
$("#cancel").addEventListener("click", () => $<HTMLDialogElement>("#editor").close());
$("#remove").addEventListener("click", () => void removeEditor());
// Clicking outside the edit dialog (its backdrop) closes it, no need to hit the × button.
$<HTMLDialogElement>("#editor").addEventListener("click", (e) => {
  const dialog = e.currentTarget as HTMLDialogElement;
  const r = dialog.getBoundingClientRect();
  if (e.target === dialog && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) {
    dialog.close();
  }
});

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
