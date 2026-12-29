import { Body, Controller, Get, Headers, HttpCode, Post } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { z } from 'zod';
import { VisitsService } from './visits.service.js';

const visitSchema = z.object({ visitorId: z.string().regex(/^[0-9a-f]{32}$/) });

@Controller()
export class VisitsController {
  constructor(private readonly visits: VisitsService) {}

  @Public()
  @Post('visits')
  @HttpCode(204)
  record(@Body({ schema: visitSchema }) body: z.infer<typeof visitSchema>, @Headers('user-agent') userAgent: string | undefined) {
    return this.visits.record(body.visitorId, userAgent);
  }

  @Get('admin/visits')
  stats() {
    return this.visits.stats();
  }
}
