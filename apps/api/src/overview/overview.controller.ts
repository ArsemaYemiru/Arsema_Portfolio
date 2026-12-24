import { Controller, Get } from '@nestjs/common';
import { GithubService } from '../github/github.service.js';
import { MessagesService } from '../messages/messages.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Controller('admin/overview')
export class OverviewController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly github: GithubService,
    private readonly messages: MessagesService,
  ) {}

  @Get()
  async overview() {
    const [newRepos, publishedRepos, totalRepos, unreadMessages, totalMessages, publishedCv, cvCount, lastSync] =
      await Promise.all([
        this.prisma.githubRepo.count({ where: { isNew: true } }),
        this.prisma.githubRepo.count({ where: { status: 'PUBLISHED', missing: false } }),
        this.prisma.githubRepo.count(),
        this.messages.unreadCount(),
        this.prisma.message.count({ where: { archived: false } }),
        this.prisma.cv.findFirst({ where: { published: true }, select: { id: true, label: true } }),
        this.prisma.cv.count(),
        this.github.lastSync(),
      ]);
    return {
      repos: { new: newRepos, published: publishedRepos, total: totalRepos },
      messages: { unread: unreadMessages, total: totalMessages },
      cv: { published: publishedCv, total: cvCount },
      lastSync,
    };
  }
}
