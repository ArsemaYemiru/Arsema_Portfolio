import { setDefaultAutoSelectFamilyAttemptTimeout } from 'node:net';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { configureApp } from './app.setup.js';
import { RevalidateService } from './revalidate/revalidate.service.js';

// Node gives each IPv6/IPv4 connection attempt 250 ms by default. Where IPv6 is
// unreachable and IPv4 is a little slow (smtp.gmail.com here took ~400 ms), every
// connection then fails with ETIMEDOUT. Give each attempt more time.
setDefaultAutoSelectFamilyAttemptTimeout(2_000);

async function bootstrap() {
  const app = configureApp(await NestFactory.create<NestExpressApplication>(AppModule));
  app.enableShutdownHooks();
  await app.listen(process.env.PORT ?? 3001);
  // The site may have rendered its fallbacks while the API was down: have it load the real data now.
  app.get(RevalidateService, { strict: false }).trigger();
}
await bootstrap();
