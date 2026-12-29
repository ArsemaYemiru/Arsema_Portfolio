import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

const DAYS = 30;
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

  async record(visitorId: string, userAgent: string | undefined) {
    if (!userAgent || BOTS.test(userAgent)) return;
    const [day] = lastDays(1);
    await this.prisma.visit.upsert({
      where: { day_visitorId: { day, visitorId } },
      create: { day, visitorId },
      update: { views: { increment: 1 } },
    });
  }

  async stats() {
    const days = lastDays(DAYS);
    const [visitors, rows] = await Promise.all([
      // One row per visitor: their latest day is enough to place them in every period.
      this.prisma.visit.groupBy({ by: ['visitorId'], _max: { day: true }, _sum: { views: true } }),
      this.prisma.visit.groupBy({ by: ['day'], where: { day: { gte: days[0] } }, _count: { _all: true }, _sum: { views: true } }),
    ]);
    const since = (day: string) => visitors.filter((v) => (v._max.day ?? '') >= day).length;
    const byDay = new Map(rows.map((r) => [r.day, r]));
    return {
      today: since(days[DAYS - 1]),
      week: since(days[DAYS - 7]),
      month: since(days[0]),
      total: visitors.length,
      views: visitors.reduce((sum, v) => sum + (v._sum.views ?? 0), 0),
      days: days.map((day) => ({ day, visitors: byDay.get(day)?._count._all ?? 0, views: byDay.get(day)?._sum.views ?? 0 })),
    };
  }
}
