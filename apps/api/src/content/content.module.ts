import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { RevalidateModule } from '../revalidate/revalidate.module.js';
import { ContentController } from './content.controller.js';
import { ContentService } from './content.service.js';

@Module({
  imports: [PrismaModule, RevalidateModule],
  controllers: [ContentController],
  providers: [ContentService],
})
export class ContentModule {}
