import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from '../config/env.js';

/**
 * Tells the Next.js site to drop its cached public data after an admin change,
 * so edits appear immediately. Best effort: the site still refreshes on its own schedule.
 */
@Injectable()
export class RevalidateService {
  private readonly logger = new Logger(RevalidateService.name);

  constructor(private readonly config: ConfigService<Env, true>) {}

  trigger(): void {
    const secret = this.config.get('REVALIDATE_SECRET', { infer: true });
    if (!secret) return;
    const url = this.config.get('REVALIDATE_URL', { infer: true });
    void fetch(url, {
      method: 'POST',
      headers: { 'x-revalidate-secret': secret },
      signal: AbortSignal.timeout(5_000),
    })
      .then((res) => {
        if (!res.ok) this.logger.warn('Site revalidation refused', { status: res.status });
      })
      .catch((error: unknown) => this.logger.warn('Site revalidation failed', { error: String(error) }));
  }
}
