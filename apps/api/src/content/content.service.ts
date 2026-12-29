import { BadRequestException, Injectable, Logger, NotFoundException, type OnApplicationBootstrap } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { RevalidateService } from '../revalidate/revalidate.service.js';
import {
  contentSchemas,
  type ContentKey,
  type ContentValue,
  type ExperienceInput,
  type ExperienceUpdate,
} from './content.schemas.js';
import { defaultExperience, defaultHero, defaultHeroPanel, defaultSummary } from './default-content.js';

const defaults: { [K in ContentKey]: ContentValue<K> } = { hero: defaultHero, summary: defaultSummary, heroPanel: defaultHeroPanel };

const experienceSelect = {
  id: true,
  organization: true,
  role: true,
  engagement: true,
  period: true,
  current: true,
  highlights: true,
  stack: true,
  sortOrder: true,
  visible: true,
} as const;

@Injectable()
export class ContentService implements OnApplicationBootstrap {
  private readonly logger = new Logger(ContentService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly revalidate: RevalidateService,
  ) {}

  async onApplicationBootstrap() {
    const seeded: string[] = [];
    for (const [key, value] of Object.entries(defaults)) {
      const { count } = await this.prisma.siteContent.createMany({ data: [{ key, value }], skipDuplicates: true });
      if (count) seeded.push(key);
    }
    if ((await this.prisma.experience.count()) === 0) {
      await this.prisma.experience.createMany({
        data: defaultExperience.map((e, i) => ({ ...e, sortOrder: i })),
      });
      seeded.push('experience');
    }
    if (seeded.length) this.logger.log('Seeded default content', { seeded });
  }

  private async read<K extends ContentKey>(key: K): Promise<ContentValue<K>> {
    const row = await this.prisma.siteContent.findUnique({ where: { key } });
    const parsed = contentSchemas[key].safeParse(row?.value);
    return (parsed.success ? parsed.data : defaults[key]) as ContentValue<K>;
  }

  private portraitMeta() {
    return this.prisma.portrait.findUnique({ where: { id: 'portrait' }, select: { alt: true, size: true, updatedAt: true } });
  }

  /** Everything the public site renders from the database, in one call. */
  async publicContent() {
    const [hero, summary, heroPanel, portrait, logo, experience] = await Promise.all([
      this.read('hero'),
      this.read('summary'),
      this.read('heroPanel'),
      this.portraitMeta(),
      this.prisma.logo.findUnique({ where: { id: 'logo' }, select: { updatedAt: true } }),
      this.prisma.experience.findMany({
        where: { visible: true },
        select: experienceSelect,
        orderBy: { sortOrder: 'asc' },
      }),
    ]);
    // The photo can only show when one exists.
    return { hero, summary, heroPanel: { ...heroPanel, showPhoto: heroPanel.showPhoto && !!portrait }, portrait, logo, experience };
  }

  async adminContent() {
    const [hero, summary, heroPanel, portrait] = await Promise.all([this.read('hero'), this.read('summary'), this.read('heroPanel'), this.portraitMeta()]);
    return { hero, summary, heroPanel, portrait };
  }

  async setContent<K extends ContentKey>(key: K, value: ContentValue<K>) {
    if (key === 'heroPanel' && (value as ContentValue<'heroPanel'>).showPhoto && !(await this.portraitMeta())) {
      throw new BadRequestException('Upload a photo before turning it on');
    }
    await this.prisma.siteContent.upsert({ where: { key }, create: { key, value }, update: { value } });
    this.revalidate.trigger();
    return value;
  }

  listExperience() {
    return this.prisma.experience.findMany({ select: experienceSelect, orderBy: { sortOrder: 'asc' } });
  }

  async createExperience(input: ExperienceInput) {
    // New entries go first: the most recent role usually leads.
    const { _min } = await this.prisma.experience.aggregate({ _min: { sortOrder: true } });
    const sortOrder = _min.sortOrder === null ? 0 : _min.sortOrder - 1;
    const created = await this.prisma.experience.create({ data: { ...input, sortOrder }, select: experienceSelect });
    this.revalidate.trigger();
    return created;
  }

  async updateExperience(id: string, input: ExperienceUpdate) {
    const { count } = await this.prisma.experience.updateMany({ where: { id }, data: input });
    if (!count) throw new NotFoundException('Experience not found');
    this.revalidate.trigger();
    return this.prisma.experience.findUniqueOrThrow({ where: { id }, select: experienceSelect });
  }

  async removeExperience(id: string) {
    const { count } = await this.prisma.experience.deleteMany({ where: { id } });
    if (!count) throw new NotFoundException('Experience not found');
    this.revalidate.trigger();
  }

  async reorderExperience(ids: string[]) {
    await this.prisma.$transaction(ids.map((id, i) => this.prisma.experience.updateMany({ where: { id }, data: { sortOrder: i } })));
    this.revalidate.trigger();
    return this.listExperience();
  }
}
