import { writeFile } from "node:fs/promises";
import { drawCard, THEMES } from "./card.mjs";
import { readProfile } from "./github.mjs";

const user = await readProfile(process.env.GITHUB_REPOSITORY_OWNER);

await Promise.all(
  Object.entries(THEMES).map(([name, theme]) =>
    writeFile(new URL(`../assets/statistics-${name}.svg`, import.meta.url), drawCard(user, theme)),
  ),
);
