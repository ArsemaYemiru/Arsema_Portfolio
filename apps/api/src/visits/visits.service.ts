import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { describeDevice, readCountry, readRef, readSource } from './visit-details.js';

const DAYS = 30;
const RECENT = 50;
const BOTS = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|whatsapp|telegram|curl|wget|python|monitor/i;

// en-CA formats dates as YYYY-MM-DD, which also sorts correctly as text.
const localDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Addis_Ababa' });

/** The last `count` days in Addis Ababa, oldest first. (No daylight saving there, so a day is always 24 h.) */
export function lastDays(count: number, now = Date.now()): string[] {
  return Array.from({ length: count }, (_, i) => localDay.format(now - (count - 1 - i) * 86_400_000));
}

@Injectable()
export class VisitsService {
  constructor(private readonly prisma: PrismaService) {}

  async record({ visitorId, referrer, ref }: { visitorId: string; referrer?: string; ref?: string }, userAgent: string | undefined, countryHeader: string | undefined) {
    if (!userAgent || BOTS.test(userAgent)) return;
    const [day] = lastDays(1);
    const lastAt = new Date();
    const country = readCountry(countryHeader);
    const link = readRef(ref);
    await this.prisma.visit.upsert({
      where: { day_visitorId: { day, visitorId } },
      create: { day, visitorId, lastAt, country, ref: link, device: describeDevice(userAgent), source: readSource(referrer) },
      // Keep how they first arrived that day; a personal link opened later still counts.
      update: { views: { increment: 1 }, lastAt, ...(link && { ref: link }) },
    });
  }

  async stats() {
    const days = lastDays(DAYS);
    const [visitors, rows, recent] = await Promise.all([
      // One row per visitor: their latest day is enough to place them in every period.
      this.prisma.visit.groupBy({ by: ['visitorId'], _min: { day: true }, _max: { day: true }, _sum: { views: true } }),
      this.prisma.visit.groupBy({ by: ['day'], where: { day: { gte: days[0] } }, _count: { _all: true }, _sum: { views: true } }),
      this.prisma.visit.findMany({ where: { lastAt: { not: null } }, orderBy: { lastAt: 'desc' }, take: RECENT }),
    ]);
    const firstDay = new Map(visitors.map((v) => [v.visitorId, v._min.day]));
    const since = (day: string) => visitors.filter((v) => (v._max.day ?? '') >= day).length;
    const byDay = new Map(rows.map((r) => [r.day, r]));
    return {
      today: since(days[DAYS - 1]),
      week: since(days[DAYS - 7]),
      month: since(days[0]),
      total: visitors.length,
      views: visitors.reduce((sum, v) => sum + (v._sum.views ?? 0), 0),
      recent: recent.map(({ visitorId, day, views, country, device, source, ref, lastAt }) => ({
        id: `${day}-${visitorId}`,
        views,
        country,
        device,
        source,
        ref,
        lastAt,
        returning: firstDay.get(visitorId) !== day,
      })),
      days: days.map((day) => ({ day, visitors: byDay.get(day)?._count._all ?? 0, views: byDay.get(day)?._sum.views ?? 0 })),
    };
  }
}
