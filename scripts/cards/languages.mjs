import { languagesOf } from "../figures.mjs";
import { CARD_WIDTH, frame } from "./frame.mjs";

const SHOWN = 6;
const WIDTH = CARD_WIDTH - 48;

export function drawLanguages({ repositories }, theme) {
  const languages = languagesOf(repositories, SHOWN);
  const covered = languages.reduce((sum, { share }) => sum + share, 0);
  let from = 24;
  const bar = languages.map(({ share, color }) => {
    const length = (share / covered) * WIDTH;
    const piece = `<rect x="${from.toFixed(1)}" y="56" width="${(length + 0.5).toFixed(1)}" height="10" fill="${color}"/>`;
    from += length;
    return piece;
  });
  const names = languages.map(({ name, share, color }, index) => {
    const x = 24 + (index % 2) * (WIDTH / 2 + 8);
    const y = 98 + Math.floor(index / 2) * 29;
    return `<circle cx="${x + 5}" cy="${y - 5}" r="5" fill="${color}"/><text x="${x + 18}" y="${y}">${name} <tspan class="quiet">${(share * 100).toFixed(1)}%</tspan></text>`;
  });
  return frame(
    { width: CARD_WIDTH, height: 190, label: `Most used languages: ${languages.map(({ name }) => name).join(", ")}`, theme },
    `<text class="title" x="24" y="34">Most used languages</text>
<clipPath id="bar"><rect x="24" y="56" width="${WIDTH}" height="10" rx="5"/></clipPath>
<g clip-path="url(#bar)">${bar.join("")}</g>
${names.join("\n")}`,
  );
}
