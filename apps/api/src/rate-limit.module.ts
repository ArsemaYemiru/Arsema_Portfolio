import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

// Imported after AuthenticationModule: global guards run in module order, so the
// admin is known here and gets their own budget; visitors are counted per IP.
@Module({
  imports: [
    ThrottlerModule.forRoot({
      throttlers: [{ ttl: 60_000, limit: 120 }],
      getTracker: (req: { user?: { id: string } | null; ip?: string }) => (req.user ? `user:${req.user.id}` : `ip:${req.ip}`),
    }),
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class RateLimitModule {}
