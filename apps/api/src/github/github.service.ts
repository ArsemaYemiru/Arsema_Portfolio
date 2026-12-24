import { Injectable, Logger, NotFoundException, type OnApplicationBootstrap } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service.js';
import { RevalidateService } from '../revalidate/revalidate.service.js';
import type { Prisma } from '../generated/prisma/client.js';
import { GithubClient } from './github.client.js';
import { languageMix, summarize, type GithubActivity } from './github-activity.js';
import type { UpdateRepo } from './github.schemas.js';

export interface SyncResult {
  total: number;
  added: number;
  updated: number;
  missing: number;
  syncedAt: string;
}

const SYNC_KEY = 'github.lastSync';
const ACTIVITY_KEY = 'github.activity';

@Injectable()
export class GithubService implements OnApplicationBootstrap {
  private readonly logger = new Logger(GithubService.name);
  private running: Promise<SyncResult> | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly client: GithubClient,
    private readonly revalidate: RevalidateService,
  ) {}

  /** First boot: fetch the activity calendar now rather than at the next cron tick. */
  async onApplicationBootstrap() {
    if (await this.activity()) return;
    void this.refreshActivity().then((changed) => changed && this.revalidate.trigger());
  }

  @Cron('0 */15 * * * *', { name: 'github-sync' })
  async scheduledSync() {
    try {
      await this.sync();
    } catch (error) {
      this.logger.warn('Scheduled GitHub sync failed', { error: String(error) });
    }
  }

  /** One sync at a time: a cron tick and a "Sync now" click share the same run. */
  sync(): Promise<SyncResult> {
    this.running ??= this.runSync().finally(() => {
      this.running = null;
    });
    return this.running;
  }

  private async runSync(): Promise<SyncResult> {
    const repos = await this.client.listPublicRepos();
    const existing = new Map(
      (await this.prisma.githubRepo.findMany({ select: { githubId: true } })).map((r) => [r.githubId, true]),
    );
    const now = new Date();
    let added = 0;
    let updated = 0;

    for (const r of repos) {
      const facts = {
        name: r.name,
        fullName: r.full_name,
        description: r.description,
        htmlUrl: r.html_url,
        homepage: r.homepage || null,
        language: r.language,
        topics: r.topics ?? [],
        stars: r.stargazers_count,
        forks: r.forks_count,
        fork: r.fork,
        archived: r.archived,
        pushedAt: r.pushed_at ? new Date(r.pushed_at) : null,
        createdAtGh: new Date(r.created_at),
        missing: false,
        syncedAt: now,
      } satisfies Prisma.GithubRepoUpdateInput;

      // Upsert by GitHub id: new repos start as unpublished drafts; existing ones
      // keep the status and display overrides set in the dashboard.
      await this.prisma.githubRepo.upsert({
        where: { githubId: r.id },
        create: { githubId: r.id, ...facts, status: 'DRAFT', isNew: true },
        update: facts,
      });
      if (existing.has(r.id)) updated++;
      else added++;
    }

    const seen = repos.map((r) => r.id);
    const { count: missing } = await this.prisma.githubRepo.updateMany({
      where: { githubId: { notIn: seen }, missing: false },
      data: { missing: true },
    });

    const result: SyncResult = { total: repos.length, added, updated, missing, syncedAt: now.toISOString() };
    await this.prisma.appState.upsert({
      where: { key: SYNC_KEY },
      create: { key: SYNC_KEY, value: { ...result } },
      update: { value: { ...result } },
    });
    const activityChanged = await this.refreshActivity();
    if (added || missing || activityChanged) this.revalidate.trigger();
    this.logger.log('GitHub sync finished', { ...result });
    return result;
  }

  /** Rebuilds the activity snapshot. A failure keeps the previous one. Returns whether it changed. */
  private async refreshActivity(): Promise<boolean> {
    try {
      const { source, days } = await this.client.contributionCalendar();
      const repos = await this.prisma.githubRepo.findMany({ where: { missing: false, fork: false }, select: { language: true } });
      const previous = await this.activity();
      const next: GithubActivity = {
        source,
        days,
        ...summarize(days),
        languages: languageMix(repos.map((r) => r.language)),
        recent: [], // filled per request from published repos only
        updatedAt: new Date().toISOString(),
      };
      const changed =
        !previous ||
        previous.total !== next.total ||
        JSON.stringify(previous.days.slice(-14)) !== JSON.stringify(next.days.slice(-14)) ||
        JSON.stringify(previous.languages) !== JSON.stringify(next.languages);
      await this.prisma.appState.upsert({
        where: { key: ACTIVITY_KEY },
        create: { key: ACTIVITY_KEY, value: { ...next } },
        update: { value: { ...next } },
      });
      return changed;
    } catch (error) {
      this.logger.warn('GitHub activity refresh failed; keeping the last snapshot', { error: String(error) });
      return false;
    }
  }

  private async activity(): Promise<GithubActivity | null> {
    const row = await this.prisma.appState.findUnique({ where: { key: ACTIVITY_KEY } });
    return (row?.value as unknown as GithubActivity | undefined) ?? null;
  }

  /** What visitors see. "Recent" names only published repos, so drafts never leak. */
  async publicActivity(): Promise<GithubActivity | null> {
    const activity = await this.activity();
    if (!activity) return null;
    const recent = await this.prisma.githubRepo.findMany({
      where: { status: 'PUBLISHED', missing: false },
      orderBy: { pushedAt: 'desc' },
      take: 3,
      select: { title: true, name: true, htmlUrl: true, pushedAt: true },
    });
    return {
      ...activity,
      recent: recent.map((r) => ({ title: r.title ?? r.name, htmlUrl: r.htmlUrl, pushedAt: r.pushedAt?.toISOString() ?? null })),
    };
  }

  async lastSync(): Promise<SyncResult | null> {
    const row = await this.prisma.appState.findUnique({ where: { key: SYNC_KEY } });
    return (row?.value as SyncResult | undefined) ?? null;
  }

  listForAdmin(status: 'new' | 'DRAFT' | 'PUBLISHED' | 'HIDDEN' | 'all') {
    const where: Prisma.GithubRepoWhereInput =
      status === 'all' ? {} : status === 'new' ? { isNew: true } : { status };
    return this.prisma.githubRepo.findMany({
      where,
      orderBy: [{ isNew: 'desc' }, { pushedAt: 'desc' }],
    });
  }

  async update(id: string, data: UpdateRepo) {
    try {
      const repo = await this.prisma.githubRepo.update({ where: { id }, data });
      this.revalidate.trigger();
      return repo;
    } catch {
      throw new NotFoundException('Repository not found');
    }
  }

  async markAllSeen() {
    await this.prisma.githubRepo.updateMany({ where: { isNew: true }, data: { isNew: false } });
  }

  /** What visitors see: published repos still on GitHub, with overrides applied. */
  async listPublished() {
    const rows = await this.prisma.githubRepo.findMany({
      where: { status: 'PUBLISHED', missing: false },
      orderBy: [{ featured: 'desc' }, { sortOrder: 'asc' }, { pushedAt: 'desc' }],
    });
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      title: r.title ?? r.name,
      summary: r.summary ?? r.description,
      tags: r.tags.length ? r.tags : r.topics,
      language: r.language,
      stars: r.stars,
      htmlUrl: r.htmlUrl,
      homepage: r.homepage,
      featured: r.featured,
      pushedAt: r.pushedAt,
    }));
  }
}
