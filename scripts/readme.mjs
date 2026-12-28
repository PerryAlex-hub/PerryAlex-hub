import { readFile, writeFile } from "node:fs/promises";
import { notablePullRequests } from "./figures.mjs";
import { NOTABLE_STARS } from "./profile.mjs";

const README = new URL("../README.md", import.meta.url);
const SECTION = /(<!-- pull requests start -->\n)[\s\S]*?(<!-- pull requests end -->)/;
const STATE = { OPEN: ["open", "Open"], MERGED: ["merged", "Merged"] };

const symbol = (name) =>
  `<picture><source media="(prefers-color-scheme: dark)" srcset="assets/symbols/${name}-dark.svg"><img src="assets/symbols/${name}-light.svg" width="16" alt=""></picture>`;

function status(state) {
  const [name, label] = STATE[state];
  return `${symbol(name)}&nbsp;${label}`;
}


const stars = (count) => `${(count / 1000).toFixed(1).replace(".0", "")}k`;
const clean = (title) => title.replace(/^\w+(\([^)]*\))?:\s*/, "").replace(/^./, (letter) => letter.toUpperCase());

export async function writePullRequests(profile) {
  const list = notablePullRequests(profile, NOTABLE_STARS)
    .sort((a, b) => b.repository.stargazerCount - a.repository.stargazerCount)
    .map(
      ({ title, number, url, state, repository: { nameWithOwner, stargazerCount } }) =>
        `- **[${nameWithOwner}](https://github.com/${nameWithOwner})** &nbsp; ${symbol("star")}&nbsp;${stars(stargazerCount)} &nbsp; ${status(state)}<br>[${clean(title)} #${number}](${url})`,
    )
    .join("\n");
  const readme = await readFile(README, "utf8");
  await writeFile(README, readme.replace(SECTION, (_, start, end) => `${start}${list}\n${end}`));
}
