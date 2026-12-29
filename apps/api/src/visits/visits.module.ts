import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { VisitsController } from './visits.controller.js';
import { VisitsService } from './visits.service.js';

@Module({ imports: [PrismaModule], controllers: [VisitsController], providers: [VisitsService] })
export class VisitsModule {}
