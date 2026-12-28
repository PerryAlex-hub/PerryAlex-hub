import { daysAgo } from "../figures.mjs";
import { CARD_WIDTH, escape, frame, icon } from "./frame.mjs";

const LINE = 52;

function wrap(text) {
  return text.split(" ").reduce(
    (lines, word) => {
      const last = lines[lines.length - 1];
      if (`${last} ${word}`.length > LINE) return [...lines, word];
      return [...lines.slice(0, -1), `${last} ${word}`.trim()];
    },
    [""],
  );
}

export function drawRepository({ name, pushedAt, primaryLanguage }, text, theme) {
  const lines = wrap(text).map((line, index) => `<text class="quiet" x="24" y="${64 + index * 20}">${escape(line)}</text>`);
  return frame(
    { width: CARD_WIDTH, height: 128, label: `${name}: ${text}`, theme },
    `${icon("repository", 24, 22, theme.quiet)}
<text class="title" x="48" y="35">${escape(name)}</text>
${lines.join("\n")}
<circle cx="30" cy="107" r="6" fill="${primaryLanguage.color}"/>
<text class="small" x="43" y="111">${escape(primaryLanguage.name)}</text>
<text class="quiet small end" x="${CARD_WIDTH - 24}" y="111">Updated ${daysAgo(pushedAt)}</text>`,
  );
}
