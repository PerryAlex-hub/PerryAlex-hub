import { shortDate, streaksOf, sum, thousands } from "../figures.mjs";
import { frame, icon } from "./frame.mjs";

const WIDTH = 830;
const HEIGHT = 178;
const RING = { x: WIDTH / 2, y: 70, radius: 40 };

function span(days) {
  if (!days.length) return "No streak yet";
  return days.length === 1 ? shortDate(days[0].date) : `${shortDate(days[0].date)} to ${shortDate(days.at(-1).date)}`;
}

function column(x, value, label, note) {
  return `<text class="huge middle" x="${x}" y="80">${value}</text>
<text class="middle" x="${x}" y="112">${label}</text>
<text class="quiet small middle" x="${x}" y="136">${note}</text>`;
}

export function drawStreak({ days, createdAt }, theme) {
  const { current, longest } = streaksOf(days);
  const share = longest.length ? current.length / longest.length : 0;
  const around = 2 * Math.PI * RING.radius;
  const total = thousands(sum(days));
  return frame(
    { width: WIDTH, height: HEIGHT, label: `${total} contributions. Current streak ${current.length} days, longest ${longest.length} days`, theme },
    `${column(WIDTH / 6, total, "Total contributions", `Since ${shortDate(createdAt, true)}`)}
<path d="M${WIDTH / 3} 30V${HEIGHT - 30}M${(WIDTH * 2) / 3} 30V${HEIGHT - 30}" stroke="${theme.border}"/>
<circle cx="${RING.x}" cy="${RING.y}" r="${RING.radius}" fill="none" stroke="${theme.track}" stroke-width="5"/>
<circle cx="${RING.x}" cy="${RING.y}" r="${RING.radius}" fill="none" stroke="${theme.flame}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(around * share).toFixed(1)} ${around.toFixed(1)}" transform="rotate(-90 ${RING.x} ${RING.y})"/>
<rect x="${RING.x - 15}" y="18" width="30" height="24" fill="${theme.paper}"/>
${icon("flame", RING.x - 12, 15, theme.flame, 1.5)}
<text class="huge middle" x="${RING.x}" y="82">${current.length}</text>
<text class="strong middle" x="${RING.x}" y="136" style="fill:${theme.flame}">Current streak, in days</text>
<text class="quiet small middle" x="${RING.x}" y="157">${span(current)}</text>
${column((WIDTH * 5) / 6, longest.length, "Longest streak, in days", span(longest))}`,
  );
}
