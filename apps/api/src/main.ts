import { setDefaultAutoSelectFamilyAttemptTimeout } from 'node:net';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { configureApp } from './app.setup.js';

// Node gives each IPv6/IPv4 connection attempt 250 ms by default. Where IPv6 is
// unreachable and IPv4 is a little slow (smtp.gmail.com here took ~400 ms), every
// connection then fails with ETIMEDOUT. Give each attempt more time.
setDefaultAutoSelectFamilyAttemptTimeout(2_000);

async function bootstrap() {
  const app = configureApp(await NestFactory.create<NestExpressApplication>(AppModule));
  app.enableShutdownHooks();
  await app.listen(process.env.PORT ?? 3001);
}
await bootstrap();
