import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { RevalidateModule } from '../revalidate/revalidate.module.js';
import { GithubClient } from './github.client.js';
import { GithubController } from './github.controller.js';
import { GithubService } from './github.service.js';
import { ProjectImagesController } from './project-images.controller.js';
import { ProjectImagesService } from './project-images.service.js';

@Module({
  imports: [PrismaModule, RevalidateModule],
  controllers: [GithubController, ProjectImagesController],
  providers: [GithubClient, GithubService, ProjectImagesService],
  exports: [GithubService],
})
export class GithubModule {}
