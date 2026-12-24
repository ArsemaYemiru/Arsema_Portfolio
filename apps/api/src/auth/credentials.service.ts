import { Injectable, Logger, type OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PasswordHasher } from '@nestjs/authentication';
import { PrismaService } from '../prisma/prisma.service.js';
import type { Env } from '../config/env.js';
import type { AdminPrincipal } from './auth.types.js';

@Injectable()
export class CredentialsService implements OnApplicationBootstrap {
  private readonly logger = new Logger(CredentialsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly passwordHasher: PasswordHasher,
    private readonly config: ConfigService<Env, true>,
  ) {}

  /** The admin, or null when the email or the password is wrong. Same timing either way. */
  async verify(email: string, password: string): Promise<AdminPrincipal | null> {
    const found = await this.prisma.adminUser.findUnique({ where: { email: email.toLowerCase() } });
    const valid = await this.passwordHasher.verify(password, found?.passwordHash);
    if (!valid || !found) return null;
    if (this.passwordHasher.needsRehash(found.passwordHash)) {
      await this.prisma.adminUser.update({
        where: { id: found.id },
        data: { passwordHash: await this.passwordHasher.hash(password) },
      });
    }
    return { id: found.id, email: found.email };
  }

  /** Sets a new password after checking the current one. False when the current password is wrong. */
  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<boolean> {
    const found = await this.prisma.adminUser.findUnique({ where: { id: userId } });
    if (!(await this.passwordHasher.verify(currentPassword, found?.passwordHash)) || !found) return false;
    await this.prisma.adminUser.update({
      where: { id: found.id },
      data: { passwordHash: await this.passwordHasher.hash(newPassword) },
    });
    this.logger.log('Admin password changed', { userId });
    return true;
  }

  /** Creates the admin from ADMIN_EMAIL / ADMIN_PASSWORD the first time the API starts. */
  async onApplicationBootstrap() {
    if ((await this.prisma.adminUser.count()) > 0) return;
    const email = this.config.get('ADMIN_EMAIL', { infer: true });
    const password = this.config.get('ADMIN_PASSWORD', { infer: true });
    if (!email || !password) {
      this.logger.warn('No admin account yet. Set ADMIN_EMAIL and ADMIN_PASSWORD and restart to create one.');
      return;
    }
    await this.prisma.adminUser.create({
      data: { email: email.toLowerCase(), passwordHash: await this.passwordHasher.hash(password) },
    });
    this.logger.log('Admin account created', { email });
  }
}
