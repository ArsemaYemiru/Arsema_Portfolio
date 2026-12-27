import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from '../config/env.js';
import { parseContributionsHtml, type ContributionDay } from './github-activity.js';

export interface GithubApiRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  topics?: string[];
  stargazers_count: number;
  forks_count: number;
  fork: boolean;
  archived: boolean;
  private: boolean;
  pushed_at: string | null;
  created_at: string;
}

/** GitHub refused the request until `retryAt`. */
export class GithubRateLimitError extends ServiceUnavailableException {
  constructor(readonly retryAt: Date) {
    super(`GitHub is rate limiting this server until ${retryAt.toISOString()}. Set GITHUB_TOKEN to raise the limit.`);
  }
}

/** When to try again if this response is a rate limit, otherwise null (a 403 can also mean "forbidden"). */
export function rateLimitedUntil(res: Response, now = Date.now()): Date | null {
  if (res.status !== 403 && res.status !== 429) return null;
  const retryAfter = Number(res.headers.get('retry-after'));
  if (retryAfter > 0) return new Date(now + retryAfter * 1000);
  const reset = Number(res.headers.get('x-ratelimit-reset'));
  if (res.headers.get('x-ratelimit-remaining') === '0' && reset > 0) return new Date(reset * 1000);
  return res.status === 429 ? new Date(now + 15 * 60_000) : null;
}

/** Reads a user's public repositories from the GitHub REST API. */
@Injectable()
export class GithubClient {
  constructor(private readonly config: ConfigService<Env, true>) {}

  async listPublicRepos(): Promise<GithubApiRepo[]> {
    const username = this.config.get('GITHUB_USERNAME', { infer: true });
    const token = this.config.get('GITHUB_TOKEN', { infer: true });
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'portfolio-sync',
    };
    if (token) headers.Authorization = `Bearer ${token}`;

    const repos: GithubApiRepo[] = [];
    for (let page = 1; page <= 10; page++) {
      const url = `https://api.github.com/users/${encodeURIComponent(username)}/repos?type=owner&sort=pushed&per_page=100&page=${page}`;
      const res = await fetch(url, { headers, signal: AbortSignal.timeout(15_000) });
      if (!res.ok) {
        const retryAt = rateLimitedUntil(res);
        if (retryAt) throw new GithubRateLimitError(retryAt);
        throw new ServiceUnavailableException(`GitHub request failed: HTTP ${res.status}`);
      }
      const batch = (await res.json()) as GithubApiRepo[];
      repos.push(...batch.filter((r) => !r.private));
      if (batch.length < 100) break;
    }
    return repos;
  }

  /**
   * The last year of contributions. With GITHUB_TOKEN, the official GraphQL API;
   * without, the public calendar page the GitHub profile shows.
   */
  async contributionCalendar(): Promise<{ source: 'graphql' | 'profile'; days: ContributionDay[] }> {
    const username = this.config.get('GITHUB_USERNAME', { infer: true });
    const token = this.config.get('GITHUB_TOKEN', { infer: true });
    if (token) {
      const res = await fetch('https://api.github.com/graphql', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'portfolio-sync' },
        body: JSON.stringify({
          query:
            'query($login: String!) { user(login: $login) { contributionsCollection { contributionCalendar { weeks { contributionDays { date contributionCount } } } } } }',
          variables: { login: username },
        }),
        signal: AbortSignal.timeout(15_000),
      });
      if (!res.ok) throw new ServiceUnavailableException(`GitHub GraphQL failed: HTTP ${res.status}`);
      const body = (await res.json()) as {
        data?: { user?: { contributionsCollection: { contributionCalendar: { weeks: { contributionDays: { date: string; contributionCount: number }[] }[] } } } };
      };
      const weeks = body.data?.user?.contributionsCollection.contributionCalendar.weeks;
      if (!weeks) throw new ServiceUnavailableException('GitHub GraphQL returned no calendar');
      return { source: 'graphql', days: weeks.flatMap((w) => w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount }))) };
    }
    const res = await fetch(`https://github.com/users/${encodeURIComponent(username)}/contributions`, {
      headers: { 'User-Agent': 'portfolio-sync', Accept: 'text/html' },
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) throw new ServiceUnavailableException(`GitHub contributions page failed: HTTP ${res.status}`);
    const days = parseContributionsHtml(await res.text());
    // A layout change on GitHub's side shows up as an empty parse: keep the last good data instead.
    if (days.length < 300) throw new ServiceUnavailableException(`Couldn't read the contribution calendar (${days.length} days)`);
    return { source: 'profile', days };
  }
}
