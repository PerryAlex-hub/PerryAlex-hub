import { roles } from "../profile.mjs";
import { escape } from "./frame.mjs";

const WIDTH = 560;
const LETTER = 14.4;
const TURN = 3.6;

function line(text, index, theme) {
  const length = text.length * LETTER;
  const left = (WIDTH - length) / 2;
  const cycle = roles.length * TURN;
  const at = (seconds) => ((index * TURN + seconds) / cycle).toFixed(4);
  const times = [0, at(0), at(1.3), at(3.1), at(3.6), 1].join(";");
  const widths = [0, 0, length, length, 0, 0].join(";");
  const caret = [left, left, left + length, left + length, left, left].map((x) => x + 3).join(";");
  const shown = [0, 1, 1, 1, 0, 0].join(";");
  const motion = `dur="${cycle}s" repeatCount="indefinite" keyTimes="${times}"`;
  return `<clipPath id="line${index}"><rect x="${left}" y="0" width="${index ? 0 : length}" height="44"><animate attributeName="width" values="${widths}" ${motion}/></rect></clipPath>
<text x="${left}" y="29" textLength="${length}" clip-path="url(#line${index})">${escape(text)}</text>
<rect x="${left}" y="9" width="2" height="26" fill="${theme.accent}" opacity="0"><animate attributeName="x" values="${caret}" ${motion}/><animate attributeName="opacity" values="${shown}" calcMode="discrete" ${motion}/></rect>`;
}

export function drawTyping(theme) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="44" viewBox="0 0 ${WIDTH} 44" role="img" aria-label="${escape(roles.join(". "))}">
<style>text { font: 600 24px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; fill: ${theme.accent}; }</style>
${roles.map((text, index) => line(text, index, theme)).join("\n")}
</svg>
`;
}
