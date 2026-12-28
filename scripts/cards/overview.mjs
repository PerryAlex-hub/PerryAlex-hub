import { notablePullRequests, pastYear, sum, thousands } from "../figures.mjs";
import { NOTABLE_STARS } from "../profile.mjs";
import { CARD_WIDTH, frame, icon } from "./frame.mjs";

export function drawOverview(profile, theme) {
  const rows = [
    ["pulse", "Contributions in the past year", sum(pastYear(profile.days))],
    ["lock", "Of those, in private repositories", profile.contributionsCollection.restrictedContributionsCount],
    ["merge", "Pull requests merged", profile.merged.totalCount],
    ["request", "Pull requests to large projects", notablePullRequests(profile, NOTABLE_STARS).length],
  ];
  const content = rows.map(
    ([name, label, value], index) => `${icon(name, 24, 58 + index * 31, theme.quiet)}
<text x="50" y="${71 + index * 31}">${label}</text>
<text class="strong end" x="${CARD_WIDTH - 24}" y="${71 + index * 31}">${thousands(value)}</text>`,
  );
  const label = rows.map(([, name, value]) => `${name}: ${thousands(value)}`).join(". ");
  return frame({ width: CARD_WIDTH, height: 190, label, theme }, `<text class="title" x="24" y="34">GitHub activity</text>\n${content.join("\n")}`);
}
