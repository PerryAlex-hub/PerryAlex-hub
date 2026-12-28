import { levelsOf, pastYear, shortDate, sum, thousands } from "../figures.mjs";
import { frame } from "./frame.mjs";

const WIDTH = 830;
const HEIGHT = 356;
const STEP = { x: 12.6, y: 4.5 };
const START = { x: 116, y: 74 };
const TALLEST = 62;
const FILL = 0.88;

function shade(color, amount) {
  const channels = [1, 3, 5].map((at) => Math.round(parseInt(color.slice(at, at + 2), 16) * amount));
  return `#${channels.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}

function tower({ week, weekday, count }, tallest, color) {
  const x = START.x + (week - weekday) * STEP.x;
  const y = START.y + (week + weekday) * STEP.y;
  const rise = 2.5 + (count / tallest) ** 0.75 * TALLEST;
  const [w, h] = [STEP.x * FILL, STEP.y * FILL];
  const at = (value) => value.toFixed(1);
  return `<path fill="${color.top}" d="M${at(x)} ${at(y - h - rise)}l${at(w)} ${at(h)}l${at(-w)} ${at(h)}l${at(-w)} ${at(-h)}z"/><path fill="${color.left}" d="M${at(x - w)} ${at(y - rise)}l${at(w)} ${at(h)}v${at(rise)}l${at(-w)} ${at(-h)}z"/><path fill="${color.right}" d="M${at(x + w)} ${at(y - rise)}l${at(-w)} ${at(h)}v${at(rise)}l${at(w)} ${at(-h)}z"/>`;
}

export function drawCalendar({ days }, theme) {
  const year = pastYear(days);
  const levelOf = levelsOf(year);
  const best = year.reduce((most, day) => (day.count > most.count ? day : most));
  const active = year.filter(({ count }) => count).length;
  const total = thousands(sum(year));
  const colors = theme.levels.map((top) => ({ top, left: shade(top, 0.8), right: shade(top, 0.62) }));
  const towers = [...year]
    .sort((a, b) => a.week + a.weekday - (b.week + b.weekday))
    .map((day) => tower(day, best.count, colors[levelOf(day.count)]));
  return frame(
    { width: WIDTH, height: HEIGHT, label: `${total} contributions in the past year, on ${active} different days`, theme },
    `${towers.join("\n")}
<text class="title end" x="${WIDTH - 24}" y="36">Contribution calendar</text>
<text class="huge end" x="${WIDTH - 24}" y="78">${total}</text>
<text class="quiet end" x="${WIDTH - 24}" y="100">contributions in the past year</text>
<text class="huge" x="24" y="${HEIGHT - 48}">${active}</text>
<text class="quiet" x="24" y="${HEIGHT - 26}">active days</text>
<text class="huge" x="140" y="${HEIGHT - 48}">${best.count}</text>
<text class="quiet" x="140" y="${HEIGHT - 26}">on the best day, ${shortDate(best.date)}</text>`,
  );
}
