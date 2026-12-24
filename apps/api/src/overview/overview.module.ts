import { Module } from '@nestjs/common';
import { GithubModule } from '../github/github.module.js';
import { MessagesModule } from '../messages/messages.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { OverviewController } from './overview.controller.js';

@Module({ imports: [PrismaModule, GithubModule, MessagesModule], controllers: [OverviewController] })
export class OverviewModule {}
