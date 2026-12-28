const SIZE = { width: 640, height: 256 };
const CHART = { left: 28, right: 612, top: 96, bottom: 170 };
const BAR = { y: 200, height: 8 };
const SHOWN = 4;

const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";
const LANGUAGE_COLORS = ["#d9a441", "#3f8a66", "#5d7ea6", "#b04a55"];

export const THEMES = {
  light: { wall: "#ece6da", text: "#15191d", quiet: "#5c5a53", line: "#b07d22", rule: "#d3cbbb" },
  dark: { wall: "#14251e", text: "#f1ebdf", quiet: "#a9b5aa", line: "#e2b45c", rule: "#2b4237" },
};

const number = (value) => value.toLocaleString("en-US");

function weeksOf({ contributionsCollection }) {
  return contributionsCollection.contributionCalendar.weeks.map(({ contributionDays }) =>
    contributionDays.reduce((sum, { contributionCount }) => sum + contributionCount, 0),
  );
}

function languagesOf({ repositories }) {
  const sizes = new Map();
  repositories.nodes.forEach(({ languages }) =>
    languages.edges.forEach(({ size, node }) => sizes.set(node.name, (sizes.get(node.name) ?? 0) + size)),
  );
  const total = [...sizes.values()].reduce((sum, size) => sum + size, 0);
  return [...sizes]
    .sort(([, a], [, b]) => b - a)
    .slice(0, SHOWN)
    .map(([name, size], index) => ({ name, share: size / total, color: LANGUAGE_COLORS[index] }));
}

function smoothPath(points) {
  return points.reduce((path, [x, y], index) => {
    if (!index) return `M${x.toFixed(1)} ${y.toFixed(1)}`;
    const [fromX, fromY] = points[index - 1];
    const middle = ((fromX + x) / 2).toFixed(1);
    return `${path}C${middle} ${fromY.toFixed(1)} ${middle} ${y.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }, "");
}

function chart(weeks) {
  const tallest = Math.max(...weeks, 1);
  const stride = (CHART.right - CHART.left) / (weeks.length - 1);
  return smoothPath(
    weeks.map((count, index) => [CHART.left + index * stride, CHART.bottom - (count / tallest) * (CHART.bottom - CHART.top)]),
  );
}

function figure(value, label, x) {
  return `<text class="figure" x="${x}" y="52">${value}</text><text class="quiet" x="${x}" y="74">${label}</text>`;
}

function languageBar(languages) {
  const width = CHART.right - CHART.left;
  const shown = languages.reduce((sum, { share }) => sum + share, 0);
  let bar = CHART.left;
  return languages
    .map(({ name, share, color }, index) => {
      const length = (share / shown) * width;
      const x = CHART.left + index * (width / SHOWN);
      const piece = `<rect x="${bar.toFixed(1)}" y="${BAR.y}" width="${Math.max(length - 2, 1).toFixed(1)}" height="${BAR.height}" fill="${color}"/>
  <circle cx="${x + 4}" cy="230" r="4" fill="${color}"/><text class="label" x="${x + 13}" y="235">${name} <tspan class="quiet">${Math.round(share * 100)}%</tspan></text>`;
      bar += length;
      return piece;
    })
    .join("\n  ");
}

export function drawCard(user, { wall, text, quiet, line, rule }) {
  const weeks = weeksOf(user).slice(0, -1);
  const active = weeks.filter(Boolean).length;
  const total = number(user.contributionsCollection.contributionCalendar.totalContributions);
  const languages = languagesOf(user);
  const summary = `${total} contributions in the past year, active in ${active} of ${weeks.length} weeks`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE.width} ${SIZE.height}" width="${SIZE.width}" height="${SIZE.height}" role="img" aria-label="${summary}">
  <style>
    text { font-family: ${FONT}; fill: ${text}; }
    .figure { font-size: 34px; font-weight: 700; letter-spacing: -0.02em; }
    .label { font-size: 14px; font-weight: 600; }
    .quiet { font-size: 14px; font-weight: 400; fill: ${quiet}; }
    .line { fill: none; stroke: ${line}; stroke-width: 3; stroke-linecap: round; }
  </style>
  <rect width="${SIZE.width}" height="${SIZE.height}" rx="10" fill="${wall}"/>
  ${figure(total, "contributions this past year", 28)}
  ${figure(`${active} of ${weeks.length}`, "weeks with new work", 268)}
  ${figure(number(Math.max(...weeks)), "in the busiest week", 456)}
  <path d="M${CHART.left} ${CHART.bottom + 8}H${CHART.right}" stroke="${rule}"/>
  <path class="line" d="${chart(weeks)}"/>
  ${languageBar(languages)}
</svg>
`;
}
