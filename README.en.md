# Daily Check-in

[简体中文](README.md)

TickTick-style habit tracking: check in N times a day, each optionally at its own planned time (or count-only). Get a reminder when a slot is due, optionally earlier, and skip holidays — in sync with NextTodo itself. Each check-in saves its actual time; missed slots take a note. Catch up on past days, with stats, and data syncs across your devices.

## Use

1. Tap **Add** at the top right: type a name, pick a daily count (buttons 1–7, or tap "8+" for any integer), pick an icon, toggle "Set check-in times" (off = count-only, no reminders), then Save.
2. Tap a habit name or day cell on the left; its detail appears instantly on the right. Tap the same habit again to collapse it, or another to switch. Tap the "Last 7 days" label to jump back to this week; side arrows page weeks.
3. In the detail, tap the circle before a slot to check in / undo, tap the recorded time to edit it, or tap Miss to write a reason (can be empty). Overdue unchecked slots turn the "forgotten" colour; checking in restores it.
4. Tap the edit icon by the detail title: change the daily count, one of 46 line icons, planned times, Remind early and Skip holidays, or delete the habit.
5. Reminders are per habit: turn off "Set check-in times" to disable reminders entirely; otherwise set Remind early (on time / 5, 10, 15, 30, 60 min before) and Skip holidays.

## About reminders

- System notifications work on **phone and desktop apps only**, not on the web (a NextTodo limitation).
- A slot is reminded at its planned time if it's still due and has no check-in or miss note; checking in cancels its reminder.
- Skip holidays is set per habit: when on, that habit skips weekends and public holidays and reminds only on working days. Make-up weekends count as workdays (reminders on) and holidays on weekdays don't (no reminder), using the same State Council day-off table as NextTodo itself (2026–2027, updated each November). Years not in the table fall back to Monday–Friday.
- Settings has a "notification self-check": send a test notification to verify this device's channel, and see each habit's settings plus per-slot why it is or isn't reminded today. Any remind-early value or old "Skip workdays" switch you set in the old global settings carries over to each habit after upgrading.
- General settings include "First day of week" (Sunday by default, or Monday), arranging the habit week strip and the month calendar alike, plus a "Daily summary" switch (off by default, 22:00 by default) that sends one notification at that time if anything is still open or missed today, naming the date, planned time and check-in number.
- Habits with "Skip holidays" on show no pale ring for weekends and public holidays in the week strip or month calendar.
- Reminders need the `notify` permission; you'll see that at install/update time.

## For developers

Based on the [NextTodo plugin template](https://github.com/JunieXD/nexttodo-plugin-template), in TypeScript + Vite.

- `plugin.json`: page `index.html`, 接下来 panel `panel.html`, settings `settings.html`, background `background.html`; only the `notify` permission.
- `src/habits.ts`: data, dates and settings; `src/holidays.ts`: the app's own day-off table and workday logic; `src/notify.ts`: rolling notification scheduler (in-memory cache avoids redundant writes; respects 20 notices / 30 days / 60 writes per minute); `src/background.ts`: the periodic tick.
- One key per thing in `nt.storage`; the `data` event only triggers redraws, never writes data. The background can't hear `data`, so a minute tick backs it up, plus visible frames nudge the schedule after a check-in.
- The interface uses only `<nt-*>` components and `--nt-` theme variables; both Chinese and English are included.

Local development:

```bash
npm install
npm run build      # makes dist/plugin.zip
npm run dev        # hot reload in developer mode
npm run check -- --strict
```

Install by picking `dist/plugin.zip` in Settings → Plugins → Add plugin → Install from file.
