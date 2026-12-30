// At the top of 接下来: today's slots still to check in, or ones already done, one tap each.
import "./panel.css";
import { checkIn, day, drawAtMidnight, habitActiveOn, habitColor, habitRestDay, hasMiss, loggedAt, loggedSlots, read, say, state } from "./habits";
import { syncAfterChange } from "./notify";

const box = document.querySelector<HTMLElement>("#today")!;
const label = document.querySelector<HTMLElement>("#label")!;
const list = document.querySelector<HTMLElement>("#habits")!;

function draw() {
  drawAtMidnight(draw);
  const today = day(new Date());
  const t = say();
  // Only today's still-open slots: a slot disappears from the panel the moment it's checked in
  // (or marked as missed), so the panel holds just what's left to do rather than a growing list.
  const items: HTMLButtonElement[] = [];
  let needed = false;
  for (const habit of state.habits) {
    if (!habitActiveOn(habit, today)) continue;
    const rest = habitRestDay(habit, today);
    const indices = habit.unlimited ? [loggedSlots(habit.id, today).length] : Array.from({ length: habit.goal }, (_, i) => i);
    for (const index of indices) {
      const at = loggedAt(habit.id, today, index);
      if (at !== undefined || hasMiss(habit.id, today, index)) continue;
      const button = document.createElement("button");
      button.dataset.slot = `${habit.id}:${index}`;
      button.style.setProperty("--hc", habitColor(habit));
      const plan = document.createElement("span");
      plan.className = "plan";
      plan.textContent = habit.timed === false ? `${t.first} ${index + 1}` : habit.slots[index] ?? "08:00";
      if (rest) {
        if (!state.showExtra) continue;
        // Skip-holiday habit on a rest day: still tappable as an extra check-in, shown faded.
        button.classList.add("extra");
        button.title = habit.name;
        button.append(`${t.extraCheck} `, plan);
      } else {
        needed = true;
        button.append(`${habit.name} `, plan);
      }
      button.setAttribute("aria-pressed", "false");
      button.addEventListener("click", () => void checkIn(habit.id, today, index).then(syncAfterChange));
      items.push(button);
    }
  }
  box.hidden = !items.length;
  label.textContent = needed ? t.today : t.todayNone;
  const focused = document.activeElement instanceof HTMLElement ? document.activeElement.dataset.slot : undefined;
  list.replaceChildren(...items);
  if (focused) list.querySelector<HTMLElement>(`[data-slot="${CSS.escape(focused)}"]`)?.focus();
}

async function load() {
  await read();
  draw();
}

nt.on("data", () => void load());
nt.on("context", () => void load());
void load();
