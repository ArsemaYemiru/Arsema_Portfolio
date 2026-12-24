import { StandardSchemaValidationPipe } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';

/** App-wide setup shared by main.ts and the e2e tests. */
export function configureApp(app: NestExpressApplication) {
  // The Next.js site proxies requests here: trust its X-Forwarded-For so
  // rate limits count real visitors, not the proxy.
  app.set('trust proxy', 'loopback');
  app.useGlobalPipes(new StandardSchemaValidationPipe());
  return app;
}
