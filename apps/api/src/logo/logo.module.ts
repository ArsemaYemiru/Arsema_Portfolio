import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { RevalidateModule } from '../revalidate/revalidate.module.js';
import { LogoController } from './logo.controller.js';
import { LogoService } from './logo.service.js';

@Module({
  imports: [PrismaModule, RevalidateModule],
  controllers: [LogoController],
  providers: [LogoService],
})
export class LogoModule {}
