import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthenticationModule } from '@nestjs/authentication';
import { ScheduleModule } from '@nestjs/schedule';
import { envSchema, type Env } from './config/env.js';
import { AppMailModule } from './mail/mail.config.js';
import { AuthModule } from './auth/auth.module.js';
import { RateLimitModule } from './rate-limit.module.js';
import { GithubModule } from './github/github.module.js';
import { MessagesModule } from './messages/messages.module.js';
import { CvModule } from './cv/cv.module.js';
import { PortraitModule } from './portrait/portrait.module.js';
import { LogoModule } from './logo/logo.module.js';
import { ContentModule } from './content/content.module.js';
import { OverviewModule } from './overview/overview.module.js';
import { VisitsModule } from './visits/visits.module.js';
import { HealthController } from './health.controller.js';
import './auth/auth.types.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validationSchema: envSchema }),
    AuthenticationModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        refreshToken: false,
        session: {
          absoluteTtl: '14d',
          idleTtl: '2d',
          cookie: { secure: config.get('COOKIE_SECURE', { infer: true }) },
          // The site proxies /backend/* to this API, so sign-in arrives from the web origin.
          trustedOrigins: [config.get('WEB_ORIGIN', { infer: true })],
        },
      }),
    }),
    RateLimitModule,
    ScheduleModule.forRoot(),
    AppMailModule,
    AuthModule,
    GithubModule,
    MessagesModule,
    CvModule,
    PortraitModule,
    LogoModule,
    ContentModule,
    OverviewModule,
    VisitsModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
