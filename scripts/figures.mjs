const DAY = 86_400_000;
const YEAR = 365;

export function streaksOf(days) {
  let run = [];
  let longest = [];
  days.forEach((day, index) => {
    const today = index === days.length - 1;
    if (day.count) run = [...run, day];
    else if (!today) run = [];
    if (run.length > longest.length) longest = run;
  });
  return { current: run, longest };
}

export function pastYear(days) {
  const recent = days.slice(-YEAR);
  const shift = new Date(recent[0].date).getUTCDay();
  return recent.map((day, index) => ({
    ...day,
    week: Math.floor((index + shift) / 7),
    weekday: (index + shift) % 7,
  }));
}

export function levelsOf(days) {
  const counts = days.map(({ count }) => count).filter(Boolean).sort((a, b) => a - b);
  const limits = [0.25, 0.5, 0.75].map((share) => counts[Math.floor(counts.length * share)] ?? 0);
  return (count) => (count ? 1 + limits.filter((limit) => count > limit).length : 0);
}

export function languagesOf(repositories, shown) {
  const totals = new Map();
  repositories.nodes.forEach(({ languages }) =>
    languages.edges.forEach(({ size, node: { name, color } }) => {
      totals.set(name, { name, color, size: (totals.get(name)?.size ?? 0) + size });
    }),
  );
  const all = [...totals.values()].sort((a, b) => b.size - a.size);
  const total = all.reduce((sum, { size }) => sum + size, 0);
  return all.slice(0, shown).map((language) => ({ ...language, share: language.size / total }));
}

export function notablePullRequests({ login, pullRequests }, stars) {
  return pullRequests.nodes.filter(
    ({ state, repository }) =>
      state !== "CLOSED" && !repository.isPrivate && repository.owner.login !== login && repository.stargazerCount >= stars,
  );
}

export const sum = (days) => days.reduce((total, { count }) => total + count, 0);

export const thousands = (value) => value.toLocaleString("en-US");

export function shortDate(date, withYear = false) {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: withYear ? "numeric" : undefined,
    timeZone: "UTC",
  });
}

export function daysAgo(date) {
  const days = Math.floor((Date.now() - new Date(date)) / DAY);
  if (days < 1) return "today";
  if (days === 1) return "yesterday";
  return days < 30 ? `${days} days ago` : shortDate(date, true);
}
