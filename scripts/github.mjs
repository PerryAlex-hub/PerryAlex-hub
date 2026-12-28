const REPOSITORY = `
  name
  description
  url
  pushedAt
  stargazerCount
  forkCount
  primaryLanguage { name color }
`;

const PROFILE = `query ($login: String!) {
  user(login: $login) {
    createdAt
    followers { totalCount }
    merged: pullRequests(states: MERGED) { totalCount }
    pullRequests(first: 50, orderBy: { field: CREATED_AT, direction: DESC }) {
      nodes {
        title
        number
        url
        state
        repository { nameWithOwner stargazerCount isPrivate owner { login } }
      }
    }
    contributionsCollection {
      totalCommitContributions
      totalPullRequestContributions
      totalPullRequestReviewContributions
      restrictedContributionsCount
    }
    repositories(first: 100, ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC) {
      totalCount
      nodes {
        ${REPOSITORY}
        languages(first: 12, orderBy: { field: SIZE, direction: DESC }) { edges { size node { name color } } }
      }
    }
  }
}`;

const CALENDAR = `query ($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar { weeks { contributionDays { date contributionCount } } }
    }
  }
}`;

async function ask(query, variables) {
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, "content-type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  const { data, errors } = await response.json();
  if (!data?.user) throw new Error(`GitHub did not answer: ${JSON.stringify(errors)}`);
  return data.user;
}

function yearsSince(createdAt) {
  const first = new Date(createdAt).getUTCFullYear();
  const last = new Date().getUTCFullYear();
  return Array.from({ length: last - first + 1 }, (_, index) => first + index);
}

async function readDays(login, year) {
  const { contributionsCollection } = await ask(CALENDAR, {
    login,
    from: `${year}-01-01T00:00:00Z`,
    to: `${year}-12-31T23:59:59Z`,
  });
  return contributionsCollection.contributionCalendar.weeks.flatMap(({ contributionDays }) => contributionDays);
}

export async function readProfile(login) {
  const profile = await ask(PROFILE, { login });
  const today = new Date().toISOString().slice(0, 10);
  const years = await Promise.all(yearsSince(profile.createdAt).map((year) => readDays(login, year)));
  const days = years
    .flat()
    .filter(({ date }) => date <= today)
    .map(({ date, contributionCount }) => ({ date, count: contributionCount }));
  return { ...profile, login, days };
}
