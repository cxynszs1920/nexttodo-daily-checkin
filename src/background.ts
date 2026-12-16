// Runs while NextTodo is open, on every device: keeps the next check-in reminders scheduled.
// Pages only load when shown; the background is where time-based work belongs.
import { clearAll, refresh } from "./notify";

async function update() {
  if (!nt.context.can.notify) {
    // A device that can't notify shouldn't carry our reminders from an earlier session.
    await clearAll();
    return;
  }
  await refresh();
}

// The background cannot hear `data` (only visible frames do) and task.* is about NextTodo's own
// tasks, not our storage. So wake on context changes and tick every minute: a slot passing or the
// date rolling over changes what should be scheduled with no data event at all.
nt.on("context", () => void update());
setInterval(() => void update(), 60 * 1000);
void update();
