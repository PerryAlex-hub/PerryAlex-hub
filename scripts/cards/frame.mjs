import { icons } from "./icons.mjs";

const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";

export const THEMES = {
  light: {
    paper: "#ffffff", border: "#d1d9e0", text: "#1f2328", quiet: "#59636e", accent: "#0969da", flame: "#d1570b", track: "#eaeef2",
    levels: ["#ebedf0", "#9be9a8", "#40c463", "#30a14e", "#216e39"],
  },
  dark: {
    paper: "#0d1117", border: "#3d444d", text: "#f0f6fc", quiet: "#9198a1", accent: "#4493f8", flame: "#f0883e", track: "#21262d",
    levels: ["#1b212a", "#0e4429", "#006d32", "#26a641", "#39d353"],
  },
};

export const CARD_WIDTH = 410;
const GAP = 8;

export function escape(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function icon(name, x, y, color, scale = 1) {
  return `<path transform="translate(${x} ${y}) scale(${scale})" fill="${color}" d="${icons[name]}"/>`;
}

export function frame({ width, height, label, theme }, content) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height + GAP}" viewBox="0 0 ${width} ${height + GAP}" role="img" aria-label="${escape(label)}">
<style>
text { font-family: ${FONT}; fill: ${theme.text}; font-size: 14px; }
.title { font-size: 16px; font-weight: 600; fill: ${theme.accent}; }
.strong { font-weight: 600; }
.huge { font-size: 30px; font-weight: 700; }
.quiet { fill: ${theme.quiet}; }
.small { font-size: 12px; }
.middle { text-anchor: middle; }
.end { text-anchor: end; }
</style>
<rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="6" fill="${theme.paper}" stroke="${theme.border}"/>
${content}
</svg>
`;
}
