import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { AuthController } from './auth.controller.js';
import { CredentialsService } from './credentials.service.js';
import { PrismaSessionStore } from './prisma-session.store.js';
import { SessionAuth } from './session-auth.provider.js';

@Module({
  imports: [PrismaModule],
  controllers: [AuthController],
  providers: [PrismaSessionStore, SessionAuth, CredentialsService],
})
export class AuthModule {}
