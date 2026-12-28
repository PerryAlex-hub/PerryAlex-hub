import { writeFile } from "node:fs/promises";
import { drawCalendar } from "./cards/calendar.mjs";
import { THEMES } from "./cards/frame.mjs";
import { drawLanguages } from "./cards/languages.mjs";
import { drawOverview } from "./cards/overview.mjs";
import { drawRepository } from "./cards/repository.mjs";
import { drawStreak } from "./cards/streak.mjs";
import { drawTyping } from "./cards/typing.mjs";
import { readProfile } from "./github.mjs";
import { featured } from "./profile.mjs";
import { writePullRequests } from "./readme.mjs";

const profile = await readProfile(process.env.GITHUB_REPOSITORY_OWNER);

function cardsFor(theme) {
  const repositories = featured.map(({ name, text }) => {
    const repository = profile.repositories.nodes.find((node) => node.name === name);
    return [name.toLowerCase(), drawRepository(repository, text, theme)];
  });
  return [
    ["typing", drawTyping(theme)],
    ["overview", drawOverview(profile, theme)],
    ["languages", drawLanguages(profile, theme)],
    ["streak", drawStreak(profile, theme)],
    ["calendar", drawCalendar(profile, theme)],
    ...repositories,
  ];
}

const files = Object.entries(THEMES).flatMap(([mode, theme]) =>
  cardsFor(theme).map(([name, card]) => writeFile(new URL(`../assets/cards/${name}-${mode}.svg`, import.meta.url), card)),
);
await Promise.all([...files, writePullRequests(profile)]);
