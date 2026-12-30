import type { NtError } from "@nexttodo/plugin";
import "./settings.css";
import { type WeekStart, read, setShowExtra, setSimpleMode, setSummary, setWeekStart, state } from "./habits";
import { clearAll as clearNotifications, diagnose, diagnoseSlots, testNotify } from "./notify";

const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;

const TEXT = {
  zh: {
    extraLabel: "额外打卡显示",
    calendar: "日历",
    calendarDesc: "选择一周的第一天，习惯列表的每周视图与习惯详情里的月历都会按它排列。",
    weekStartLabel: "一周的第一天",
    mon: "周一",
    sun: "周日",
    simpleLabel: "精简模式",
    summary: "汇总提醒",
    summaryDesc: "打开后，每天到设定时间若今天还有未完成或忘记的打卡，会发送一条汇总通知，写清日期、时段和第几次。默认关闭，默认提醒时间为 22:00。",
    summaryLabel: "每日汇总提醒",
    summaryTimeLabel: "提醒时间",
    summaryOnSaved: "已开启汇总提醒",
    summaryOffSaved: "已关闭汇总提醒",
    notify: "打卡提醒",
    notifyDesc: "每个习惯可在自己的编辑页单独设置提前提醒和跳过节假日。系统通知只在手机和桌面 App 上生效，网页端不支持；且是顶部通知栏提醒，不是弹窗。",
    selfcheck: "通知自检",
    selfcheckDesc: "点下面的按钮发一条测试通知（约 10 秒后到）。若收不到，先看下方状态——“本机可发通知”为否说明当前是网页端，“待发提醒”为空说明没有可提醒的时段。",
    testBtn: "发送测试通知",
    testing: "测试通知已排，约 10 秒后应收到",
    testFail: "发送失败：",
    data: "数据管理",
    dataDesc: "数据保存在插件存储中，会同步到你登录的各台设备。每次打卡记录了实际时间，忘记的时段可写备注说明原因。清空会删除所有数据，无法撤销。",
    clear: "清空所有数据",
    clearAsk: "删除所有习惯、打卡时间和备注？此操作无法撤销。",
    cleared: "已清空所有数据",
    limited: "清除太快，请稍后再点一次继续",
    about: "关于",
    aboutDesc:
      "每日打卡：为习惯设定每天打卡次数和各时段时间，每次打卡记录实际时刻，忘记打卡可写备注说明原因。支持补记往期、连续达标统计、月历热力图和到点提醒。",
  },
  en: {
    extraLabel: "Show extra check-ins",
    calendar: "Calendar",
    calendarDesc: "Pick the first day of the week. The week strip in the habit list and the month calendar in a habit's details follow it.",
    weekStartLabel: "First day of week",
    mon: "Monday",
    sun: "Sunday",
    simpleLabel: "Compact mode",
    summary: "Daily summary",
    summaryDesc: "When on, at the set time each day, if anything is still open or marked missed today, one summary notification is sent naming the date, planned time and check-in number. Off by default; default time 22:00.",
    summaryLabel: "Daily summary reminder",
    summaryTimeLabel: "Reminder time",
    summaryOnSaved: "Summary reminder on",
    summaryOffSaved: "Summary reminder off",
    notify: "Reminders",
    notifyDesc: "Set remind-early and skip-holidays per habit in its own edit page. System notifications work on the phone and desktop apps only, not on the web — and as a notification-bar alert, not a pop-up.",
    selfcheck: "Notification self-check",
    selfcheckDesc: "Tap below to send a test notification (~10s later). If it never arrives, check the status below — “Can notify” being no means this is the web; no “Pending” entries means there's no slot left to remind.",
    testBtn: "Send test notification",
    testing: "Test scheduled — you should get it in ~10s",
    testFail: "Failed to send: ",
    data: "Data",
    dataDesc: "Data lives in the plugin's storage and syncs to your devices. Each check-in saves its actual time; a missed slot can carry a note. Clearing removes everything for good.",
    clear: "Clear all data",
    clearAsk: "Delete every habit, check-in and note? This cannot be undone.",
    cleared: "All data cleared",
    limited: "Too fast — tap again in a moment to continue",
    about: "About",
    aboutDesc:
      "Daily Check-in: set a daily count and planned times per habit, log each check-in's actual time, and note why a slot was missed. Catch up on past days, with streaks, a month calendar and timed reminders.",
  },
};
const text = () => TEXT[nt.context.language];

async function draw() {
  const t = text();
  $("#extra-label").textContent = t.extraLabel;
  $<HTMLInputElement>("#extra-on").checked = state.showExtra;
  $("#calendar-title").textContent = t.calendar;
  $("#calendar-desc").textContent = t.calendarDesc;
  $("#weekstart-label").textContent = t.weekStartLabel;
  $("#simple-label").textContent = t.simpleLabel;
  $<HTMLInputElement>("#simple-on").checked = state.simpleMode;
  $("#summary-title").textContent = t.summary;
  $("#summary-desc").textContent = t.summaryDesc;
  $("#summary-label").textContent = t.summaryLabel;
  $("#summary-time-label").textContent = t.summaryTimeLabel;
  const seg = $("#week-start");
  for (const btn of seg.querySelectorAll<HTMLButtonElement>("button")) {
    const value = btn.dataset.value as WeekStart;
    btn.textContent = value === "mon" ? t.mon : t.sun;
    btn.setAttribute("aria-pressed", String(value === state.weekStart));
  }
  $<HTMLInputElement>("#summary-on").checked = state.summaryOn;
  $<HTMLInputElement>("#summary-time").value = state.summaryAt;
  $("#notify-title").textContent = t.notify;
  $("#notify-desc").textContent = t.notifyDesc;
  $("#selfcheck-title").textContent = t.selfcheck;
  $("#selfcheck-desc").textContent = t.selfcheckDesc;
  $("#test-notify").textContent = t.testBtn;
  $("#data-title").textContent = t.data;
  $("#data-desc").textContent = t.dataDesc;
  $("#about-title").textContent = t.about;
  $("#about").textContent = t.aboutDesc;
  $("#clear").textContent = t.clear;
  void renderDiagnose();
}

/** Shows the scheduler's real state so a user can tell web-vs-app, empty-vs-scheduled at a glance. */
async function renderDiagnose() {
  const d = await diagnose();
  const zh = nt.context.language === "zh";
  const yes = zh ? "是" : "yes";
  const no = zh ? "否" : "no";
  const leadOf = (n: number) => (n === 0 ? (zh ? "准时" : "on time") : `${n}${zh ? "分钟前" : "m before"}`);
  const lines = [
    `${zh ? "本机可发通知" : "Can notify"}: ${d.canNotify ? yes : no}`,
    `${zh ? "本机类型" : "Platform"}: ${d.canNotify ? (zh ? "手机/桌面 App" : "phone/desktop app") : (zh ? "网页（不支持通知）" : "web (no notifications)")}`,
    `${zh ? "当前时间" : "Now"}: ${d.now}`,
    `${zh ? "习惯 / 时段总数" : "Habits / slots"}: ${d.habits} / ${d.slots}`,
    `${zh ? "汇总提醒" : "Summary"}: ${d.summaryOn ? `${zh ? "开" : "on"} · ${d.summaryAt}` : zh ? "关" : "off"}`,
    `${zh ? "各习惯提醒设置" : "Per-habit settings"}:`,
    ...d.perHabit.map((h) => `  · ${h.name}: ${zh ? "提前" : "lead"} ${leadOf(h.lead)}, ${zh ? "跳过节假日" : "skip holidays"} ${h.skipHoliday ? yes : no}`),
    `${zh ? "已排进系统的通知" : "Scheduled in app"}: ${d.scheduled.length}`,
    ...d.scheduled.map((x) => `  · ${x}`),
    `${zh ? "待发提醒（下次到点）" : "Pending (next due)"}: ${d.next.length}`,
    ...d.next.map((x) => `  · ${x.body}`),
    zh ? "逐时段状态：" : "Per-slot status:",
    ...(await diagnoseSlots()).map((row) => `  · ${row}`),
  ];
  if (d.capped) lines.push(zh ? "⚠ 提醒超过 20 条上限，部分未排" : "⚠ More than 20 reminders; some were skipped");
  if (d.error) lines.push(`${zh ? "错误" : "Error"}: ${d.error}`);
  if (!d.canNotify)
    lines.push(zh ? "★ 网页端不会发通知，请在手机或桌面 App 中打开本插件测试" : "★ The web can't notify — open this plugin in the phone or desktop app to test");
  $("#selfcheck-out").textContent = lines.join("\n");
}

async function clearAll() {
  const t = text();
  if (!(await nt.ui.confirm(t.clearAsk))) return;
  const keys = (await nt.storage.keys()).filter((k) =>
    k.startsWith("habit:") || k.startsWith("log:") || k.startsWith("miss:"),
  );
  let removed = 0;
  try {
    // Plugins may write 60 times a minute; stop at 50 and let a second tap finish the rest.
    for (const key of keys.slice(0, 50)) {
      await nt.storage.remove(key);
      removed++;
    }
  } catch (e) {
    if ((e as NtError).code !== "too_fast") throw e;
  }
  await read();
  await clearNotifications(); // no habits left: take back any reminders we had scheduled
  await draw();
  await nt.ui.toast(removed < keys.length ? t.limited : t.cleared);
}

$("#week-start").addEventListener("click", (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-value]");
  if (!btn) return;
  void setWeekStart(btn.dataset.value as WeekStart).then(() => draw());
});
$("#simple-on").addEventListener("change", (e) => {
  void setSimpleMode((e.target as HTMLInputElement).checked).then(() => draw());
});
$("#extra-on").addEventListener("change", (e) => {
  void setShowExtra((e.target as HTMLInputElement).checked).then(() => draw());
});
$("#summary-on").addEventListener("change", (e) => {
  const on = (e.target as HTMLInputElement).checked;
  const t = text();
  void setSummary(on, $<HTMLInputElement>("#summary-time").value)
    .then(() => draw())
    .then(() => nt.ui.toast(on ? t.summaryOnSaved : t.summaryOffSaved));
});
$("#summary-time").addEventListener("change", (e) => {
  const input = e.target as HTMLInputElement;
  void setSummary($<HTMLInputElement>("#summary-on").checked, input.value).then(() => {
    input.value = state.summaryAt;
    void renderDiagnose();
  });
});
$("#clear").addEventListener("click", () => void clearAll());
$("#test-notify").addEventListener("click", () => {
  const t = text();
  void testNotify()
    .then(() => nt.ui.toast(t.testing))
    .catch((e) => nt.ui.toast(t.testFail + String(e)));
});
nt.on("context", () => void draw());
// Tapping outside the settings content closes the plugin's settings dialog, like a sheet.
document.addEventListener("click", (e) => {
  const main = document.querySelector("main");
  const target = e.target;
  if (!main || !(target instanceof Node)) return;
  if (main.contains(target)) return;
  try {
    void nt.ui.close?.();
  } catch {
    // Not inside a dismissible dialog on this platform — nothing to close.
  }
});
void read().then(draw);
