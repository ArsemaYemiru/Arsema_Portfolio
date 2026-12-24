import { createHash, randomBytes } from 'node:crypto';
import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Mailer, html } from '@nestjs/mail';
import { PrismaService } from '../prisma/prisma.service.js';
import type { Env } from '../config/env.js';
import type { CreateMessage, UpdateMessage } from './messages.schemas.js';

const select = {
  id: true,
  name: true,
  email: true,
  phone: true,
  body: true,
  read: true,
  archived: true,
  emailSent: true,
  createdAt: true,
} as const;

@Injectable()
export class MessagesService {
  private readonly logger = new Logger(MessagesService.name);
  private readonly salt: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly mailer: Mailer,
    private readonly config: ConfigService<Env, true>,
  ) {
    this.salt = config.get('IP_HASH_SALT', { infer: true }) ?? randomBytes(16).toString('hex');
  }

  /**
   * Stores the message first, then emails it. A failed email never loses the
   * message: it stays in the inbox flagged `emailSent: false`.
   */
  async create(input: CreateMessage, ip: string | undefined): Promise<{ ok: true }> {
    if (input.website) {
      this.logger.warn('Contact form honeypot triggered; message dropped');
      return { ok: true }; // look like success so bots don't adapt
    }
    const message = await this.prisma.message.create({
      data: {
        name: input.name,
        email: input.email,
        phone: input.phone,
        body: input.message,
        ipHash: ip ? createHash('sha256').update(this.salt + ip).digest('hex').slice(0, 32) : null,
      },
    });
    void this.notify(message.id, input);
    return { ok: true };
  }

  async notify(id: string, input: Omit<CreateMessage, 'website'>): Promise<void> {
    try {
      await this.mailer.send({
        to: this.config.get('CONTACT_INBOX', { infer: true }),
        replyTo: { name: input.name, address: input.email },
        subject: `New portfolio message from ${input.name}`,
        text: [
          `Name: ${input.name}`,
          `Email: ${input.email}`,
          `Phone: ${input.phone ?? '—'}`,
          '',
          input.message,
          '',
          'Reply to this email to answer directly.',
        ].join('\n'),
        html: html`<div style="font-family:system-ui,sans-serif;max-width:560px">
          <h2 style="margin:0 0 12px">New message from your portfolio</h2>
          <table style="border-collapse:collapse;margin-bottom:16px">
            <tr><td style="padding:4px 12px 4px 0;color:#666">Name</td><td><strong>${input.name}</strong></td></tr>
            <tr><td style="padding:4px 12px 4px 0;color:#666">Email</td><td>${input.email}</td></tr>
            <tr><td style="padding:4px 12px 4px 0;color:#666">Phone</td><td>${input.phone ?? '—'}</td></tr>
          </table>
          <div style="white-space:pre-wrap;padding:16px;background:#f6f6f6;border-radius:8px">${input.message}</div>
          <p style="color:#888;font-size:12px">Reply to this email to answer directly.</p>
        </div>`,
      });
      await this.prisma.message.update({ where: { id }, data: { emailSent: true } });
    } catch (error) {
      this.logger.error('Contact email failed; message kept in the inbox', { id, error: String(error) });
    }
  }

  list(filter: 'inbox' | 'unread' | 'archived' | 'all') {
    const where =
      filter === 'inbox'
        ? { archived: false }
        : filter === 'unread'
          ? { archived: false, read: false }
          : filter === 'archived'
            ? { archived: true }
            : {};
    return this.prisma.message.findMany({ where, select, orderBy: { createdAt: 'desc' }, take: 500 });
  }

  async update(id: string, data: UpdateMessage) {
    try {
      return await this.prisma.message.update({ where: { id }, data, select });
    } catch {
      throw new NotFoundException('Message not found');
    }
  }

  async remove(id: string) {
    const { count } = await this.prisma.message.deleteMany({ where: { id } });
    if (!count) throw new NotFoundException('Message not found');
  }

  unreadCount() {
    return this.prisma.message.count({ where: { read: false, archived: false } });
  }
}
