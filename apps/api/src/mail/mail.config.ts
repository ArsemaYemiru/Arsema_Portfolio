import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LogMailTransport, MailModule, SmtpTransport } from '@nestjs/mail';
import type { Env } from '../config/env.js';

/**
 * Gmail SMTP when an app password is configured; otherwise emails are written
 * to the log (development only: @nestjs/mail refuses a log transport in production).
 */
export const AppMailModule = MailModule.forRootAsync({
  isGlobal: true,
  inject: [ConfigService],
  useFactory: (config: ConfigService<Env, true>) => {
    const user = config.get('SMTP_USER', { infer: true });
    const pass = config.get('SMTP_APP_PASSWORD', { infer: true });
    if (!user || !pass) {
      new Logger('Mail').warn('SMTP_USER / SMTP_APP_PASSWORD not set: contact emails are logged, not sent.');
      return { transport: new LogMailTransport({ body: false }), from: 'portfolio@localhost', retry: false };
    }
    const port = config.get('SMTP_PORT', { infer: true });
    return {
      transport: new SmtpTransport({
        host: config.get('SMTP_HOST', { infer: true }),
        port,
        secure: port === 465,
        auth: { user, pass },
        timeouts: { connect: '10s', command: '20s' },
      }),
      from: { name: 'Portfolio contact form', address: user },
      retry: 2,
    };
  },
});
