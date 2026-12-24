import { Injectable } from '@nestjs/common';
import { AuthenticationRegistry, SessionCookieProvider, type SessionRecord } from '@nestjs/authentication';
import { PrismaService } from '../prisma/prisma.service.js';
import type { AdminPrincipal } from './auth.types.js';

@Injectable()
export class SessionAuth extends SessionCookieProvider<AdminPrincipal> {
  constructor(
    private readonly prisma: PrismaService,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this);
  }

  /** Loads the admin on every request: a deleted admin is signed out at once. */
  protected validate(session: SessionRecord) {
    return this.prisma.adminUser.findUnique({
      where: { id: session.userId },
      select: { id: true, email: true },
    });
  }
}
