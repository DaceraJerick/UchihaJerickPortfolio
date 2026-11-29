// Saves the last year of GitHub contributions (private ones included) to
// public/github-contributions.json, using GitHub's official GraphQL API.
// Needs GH_CONTRIB_TOKEN (a classic token with read:user). Without it, or if
// the request fails, it writes nothing and the site falls back to the public API.
import { writeFile } from "node:fs/promises";

const LOGIN = "DaceraJerick";
const OUT = new URL("../public/github-contributions.json", import.meta.url);
const token = process.env.GH_CONTRIB_TOKEN;

const LEVELS = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

const query = `query ($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount contributionLevel } }
      }
    }
  }
}`;

async function main() {
  if (!token) {
    console.log("GH_CONTRIB_TOKEN is not set: skipping, the site will use the public API.");
    return;
  }
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "portfolio-contributions",
    },
    body: JSON.stringify({ query, variables: { login: LOGIN } }),
  });
  const body = await res.json().catch(() => null);
  const calendar = body?.data?.user?.contributionsCollection?.contributionCalendar;
  if (!res.ok || !calendar) {
    console.warn("Could not load contributions:", res.status, JSON.stringify(body?.errors ?? body));
    return;
  }
  const contributions = calendar.weeks
    .flatMap((w) => w.contributionDays)
    .map((d) => ({
      date: d.date,
      count: d.contributionCount,
      level: LEVELS[d.contributionLevel] ?? 0,
    }));
  const data = {
    generatedAt: new Date().toISOString(),
    total: calendar.totalContributions,
    contributions,
  };
  await writeFile(OUT, JSON.stringify(data));
  console.log(`Saved ${contributions.length} days, ${calendar.totalContributions} contributions.`);
}

main().catch((err) => {
  // Never fail the deploy over this.
  console.warn("Could not load contributions:", err?.message ?? err);
});
