import { Injectable } from '@nestjs/common';
import { AuthenticationStorage, type SessionRecord, type SessionStore } from '@nestjs/authentication';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

type Row = Prisma.SessionGetPayload<object>;

function toRecord(row: Row): SessionRecord {
  return {
    id: row.id,
    userId: row.userId,
    createdAt: row.createdAt,
    expiresAt: row.expiresAt,
    lastActiveAt: row.lastActiveAt,
    mfa: (row.mfa ?? undefined) as SessionRecord['mfa'],
    metadata: (row.metadata ?? undefined) as SessionRecord['metadata'],
    extra: (row.extra ?? undefined) as SessionRecord['extra'],
  };
}

const json = (v: unknown) => (v === undefined ? undefined : (v as Prisma.InputJsonValue));

/** Keeps admin sessions in Postgres so they survive restarts (required in production). */
@Injectable()
export class PrismaSessionStore implements SessionStore {
  constructor(
    private readonly prisma: PrismaService,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({ sessions: this });
  }

  async getSession(id: string) {
    const row = await this.prisma.session.findUnique({ where: { id } });
    return row ? toRecord(row) : undefined;
  }

  async createSession(record: SessionRecord) {
    await this.prisma.session.create({
      data: {
        id: record.id,
        userId: record.userId,
        createdAt: record.createdAt,
        expiresAt: record.expiresAt,
        lastActiveAt: record.lastActiveAt,
        mfa: json(record.mfa),
        metadata: json(record.metadata),
        extra: json(record.extra),
      },
    });
  }

  async touchSession(id: string, lastActiveAt: Date) {
    await this.prisma.session.updateMany({ where: { id }, data: { lastActiveAt } });
  }

  async deleteSession(id: string) {
    const { count } = await this.prisma.session.deleteMany({ where: { id } });
    return count > 0;
  }

  async listUserSessions(userId: string) {
    const rows = await this.prisma.session.findMany({ where: { userId } });
    return rows.map(toRecord);
  }

  async deleteUserSessions(userId: string) {
    await this.prisma.session.deleteMany({ where: { userId } });
  }
}
