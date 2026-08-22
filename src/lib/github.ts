import "server-only";
import { site } from "@/content/site";

export type ContributionDay = {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
};

export type GitHubContributions = {
  totalContributions: number;
  activeDays: number;
  currentStreak: number;
  longestStreak: number;
  days: ContributionDay[];
};

const LEVEL_MAP: Record<string, 0 | 1 | 2 | 3 | 4> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

const QUERY = `
  query($login: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $login) {
      contributionsCollection(from: $from, to: $to) {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
              contributionLevel
            }
          }
        }
      }
    }
  }
`;

function computeStreaks(
  days: ContributionDay[],
  todayStr: string
): { activeDays: number; currentStreak: number; longestStreak: number } {
  let activeDays = 0;
  let longestStreak = 0;
  let runningStreak = 0;

  for (const day of days) {
    if (day.count > 0) {
      activeDays += 1;
      runningStreak += 1;
      longestStreak = Math.max(longestStreak, runningStreak);
    } else {
      runningStreak = 0;
    }
  }

  let currentStreak = 0;
  for (let i = days.length - 1; i >= 0; i -= 1) {
    if (days[i].count > 0) {
      currentStreak += 1;
      continue;
    }
    // Today isn't over yet, so a zero so far doesn't mean the streak broke -
    // skip it and keep looking at fully-elapsed days. Any other zero day
    // genuinely ends the streak.
    if (days[i].date === todayStr) {
      continue;
    }
    break;
  }

  return { activeDays, currentStreak, longestStreak };
}

export async function getGitHubContributions(): Promise<GitHubContributions | null> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    return null;
  }

  try {
    const to = new Date();
    // Start of the month 5 months back (so the window is 6 calendar months:
    // e.g. today in August -> from March 1) rather than a rolling 6-month
    // lookback, which bleeds into a sliver of a 7th month too narrow to
    // label. GitHub returns a partial week as-is instead of aligning it to
    // Sunday, and the grid below assumes Sunday-aligned weeks, so snap
    // forward to the next Sunday when the 1st isn't already one - this
    // never pulls in days from the prior month.
    const monthStart = new Date(Date.UTC(to.getUTCFullYear(), to.getUTCMonth() - 5, 1));
    const dayOfWeek = monthStart.getUTCDay();
    const from =
      dayOfWeek === 0
        ? monthStart
        : new Date(Date.UTC(to.getUTCFullYear(), to.getUTCMonth() - 5, 1 + (7 - dayOfWeek)));

    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query: QUERY,
        variables: {
          login: site.githubUsername,
          from: from.toISOString(),
          to: to.toISOString(),
        },
      }),
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      return null;
    }

    const json = await res.json();
    const calendar = json?.data?.user?.contributionsCollection?.contributionCalendar;
    if (!calendar) {
      return null;
    }

    const todayStr = to.toISOString().slice(0, 10);
    const days: ContributionDay[] = calendar.weeks
      .flatMap(
        (week: { contributionDays: { date: string; contributionCount: number; contributionLevel: string }[] }) =>
          week.contributionDays.map((d) => ({
            date: d.date,
            count: d.contributionCount,
            level: LEVEL_MAP[d.contributionLevel] ?? 0,
          }))
      )
      // The API can include a day or two beyond "to"; drop anything after
      // today so the graph and streaks never show not-yet-happened days.
      .filter((d: ContributionDay) => d.date <= todayStr);

    const { activeDays, currentStreak, longestStreak } = computeStreaks(days, todayStr);

    return {
      totalContributions: calendar.totalContributions,
      activeDays,
      currentStreak,
      longestStreak,
      days,
    };
  } catch {
    return null;
  }
}
