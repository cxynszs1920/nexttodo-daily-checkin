# Daily Check-in

[简体中文](README.md)

For anyone who checks in several times a day and wants to be reminded on time. Check in N times a day or unlimited times, each optionally at its own planned time (or count-only). Get a reminder when a slot is due, optionally earlier, and skip holidays — in sync with NextTodo itself. Each check-in saves its actual time; missed slots take a note. Catch up on past days, with month and year square stats, and data syncs across your devices.

## How to use

1. **Add a habit**: tap the color dot on the left of **Add** to set the button's own color (presets or a custom wheel; it only tints the button outline and does not change the new habit's color). Tap **Add** to type a name and pick a daily count from `1–5`, `6+` for any integer, or `∞` for unlimited (hides all check-in times and reminders). The **calendar icon** at the right of the count row picks specific dates (shared by create and edit: tap a month name to select/clear the whole month, tap a square to toggle one day, tap the year to jump back to this year, and tap outside the picker to save and exit; leave it off to run every day, and unselected days need no check-in). Then pick an icon (48 distinct line icons) and a habit color, and optionally set check-in times, planned times for each slot, Remind early and Skip holidays.
2. **Long horizontal card**: top-left shows the vertically centered icon and name — tap to edit (or **long-press** to drag-reorder habits). The right half is a calendar of squares aligned with the current month and the "First day of week" setting. Square semantics: days before creation outside the backfill window stay hollow and cannot be checked in; normal days deepen with progress — ✓ when complete, ✗ when zero on a past day, and the check-in count when partially done; no-check-in-needed days (weekends / holidays / unselected dates) stay hollow with no ✗ when empty, show the count after checking in, and ✓ once the goal is reached; today with zero check-ins shows no ✗ until the last timed slot is overdue (or until tomorrow for count-only habits); unlimited (∞) habits show ✗ at zero and the check-in count afterwards, never ✓. All numbers, ✓ and ✗ are derived from the habit color for high contrast in both light and dark themes. Tapping a square focuses only that habit's day and switches its stats and check-in pills.
3. **Stats and check-in pills**: the middle of the card is a compact 2×2 stat grid (total check-ins / current streak / month check-ins / month completion rate). Along the bottom is a horizontal row of check-in pills: the next-up pill is always first, followed by completed records newest-first with continuous numbering. Tap the circle to check in / undo, tap a recorded time to edit it, and tap "Not checked in" / "Incomplete" to write a custom note (checking in clears it). The note input has no Save/Cancel buttons: tap the same spot to discard, or tap the card's blank space to save. No-check-in-needed days show "Extra check-in" on their pills.
4. **Miss list and year overview**: the miss strip is collapsed by default; tap blank space to expand it and tap any record to move only that habit's focus and check-in pills to that date (without opening an input; in compact mode the week squares switch to that record's week). Tap the top-left date to return to today; tap the top-right "2026年12月" for a compact 12-month overview ("month on the left, squares on the right", width-adaptive). In full mode tapping a month enters that month for that habit; exiting restores the current month in the header while each habit keeps its own selected month. In compact mode the overview is preview-only and any tap exits it.
5. **"Next" panel**: shows today's pending habits with habit-colored outlines; turn off "Show extra check-ins" in settings to hide extra-check-in buttons there.

## Settings

- **Per habit**: set check-in times, each slot's planned time, Remind early (on time / 5, 10, 15, 30, 60 min before), Skip holidays and specific dates; turning off "Set check-in times" or choosing ∞ disables reminders.
- **General**: "First day of week" (Sunday by default, or Monday) aligns the squares and calendar; **Compact mode** (off by default, hides card stats and shows only the current week's squares, making the year overview preview-only); **Show extra check-ins** (off by default, controls extra-check-in buttons in "Next"); a "Daily summary" switch (off by default, 22:00); and a notification self-check showing each habit's settings and why it is or isn't reminded today.

## Permissions

- **Notify**: sends local reminders at planned times, with the early lead or in the daily summary; works on phone and desktop apps only, not on the web.
- **Network**: accesses only `cdn.jsdelivr.net` to fetch the State Council day-off and make-up schedule for years outside the built-in table, once a year and cached. No check-in data is sent out.

## FAQ

- **Why don't I get reminders on the web?** System notifications are provided by NextTodo's phone and desktop apps, not the web version.
- **Do skipped holidays break my streak?** No. Weekends and public holidays show outlined blocks (no check-in needed); they neither count toward nor break a streak — only a missed scheduled day resets it. Make-up weekends count as workdays and holidays on weekdays don't, using the same day-off table as NextTodo itself (2026–2027, updated each November; years outside the table fall back to Monday–Friday and try to fetch the schedule online).
- **Are my old reminder settings kept after upgrading?** Yes. Any remind-early value or old "Skip workdays" switch from the previous global settings carries over to each habit.
