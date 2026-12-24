/** Pure helpers that turn GitHub's contribution calendar into what the portfolio shows. */

export type ContributionDay = {
  date: string; // YYYY-MM-DD
  count: number;
};

export type GithubActivity = {
  source: 'graphql' | 'profile';
  days: ContributionDay[];
  total: number;
  activeDays: number;
  /** Consecutive days with contributions, ending today or yesterday. */
  streak: number;
  longestStreak: number;
  languages: { name: string; share: number }[];
  recent: { title: string; htmlUrl: string; pushedAt: string | null }[];
  updatedAt: string;
};

/**
 * Reads the calendar from github.com/users/{name}/contributions, the public page
 * the profile embeds. Each day cell has an id and a date; its count is in the
 * matching tooltip ("3 contributions on May 2nd." / "No contributions on ...").
 */
export function parseContributionsHtml(html: string): ContributionDay[] {
  const tips = new Map<string, number>();
  for (const m of html.matchAll(/for="(contribution-day-component-[\d-]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
    const n = /^\s*([\d,]+)\s+contributions?/.exec(m[2]);
    tips.set(m[1], n ? Number(n[1].replace(/,/g, '')) : 0);
  }
  const days: ContributionDay[] = [];
  for (const m of html.matchAll(/data-date="(\d{4}-\d{2}-\d{2})"\s+id="(contribution-day-component-[\d-]+)"/g)) {
    days.push({ date: m[1], count: tips.get(m[2]) ?? 0 });
  }
  return days.sort((a, b) => a.date.localeCompare(b.date));
}

export function summarize(days: ContributionDay[], today = new Date()) {
  const total = days.reduce((s, d) => s + d.count, 0);
  const activeDays = days.filter((d) => d.count > 0).length;

  let longestStreak = 0;
  let run = 0;
  for (const d of days) {
    run = d.count > 0 ? run + 1 : 0;
    longestStreak = Math.max(longestStreak, run);
  }

  // Current streak: today may still be empty, so it can end yesterday.
  const todayIso = today.toISOString().slice(0, 10);
  const past = days.filter((d) => d.date <= todayIso);
  let i = past.length - 1;
  if (i >= 0 && past[i].date === todayIso && past[i].count === 0) i--;
  let streak = 0;
  for (; i >= 0 && past[i].count > 0; i--) streak++;

  return { total, activeDays, streak, longestStreak };
}

/** Share of non-fork repositories per language, largest first; the tail is folded into "Other". */
export function languageMix(languages: (string | null)[], max = 4) {
  const counts = new Map<string, number>();
  for (const l of languages) if (l) counts.set(l, (counts.get(l) ?? 0) + 1);
  const all = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const sum = all.reduce((s, [, n]) => s + n, 0);
  if (!sum) return [];
  const top = all.slice(0, max).map(([name, n]) => ({ name, share: n / sum }));
  const rest = all.slice(max).reduce((s, [, n]) => s + n, 0);
  if (rest) top.push({ name: 'Other', share: rest / sum });
  return top;
}
