import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { RevalidateModule } from '../revalidate/revalidate.module.js';
import { PortraitController } from './portrait.controller.js';
import { PortraitService } from './portrait.service.js';

@Module({
  imports: [PrismaModule, RevalidateModule],
  controllers: [PortraitController],
  providers: [PortraitService],
})
export class PortraitModule {}
