import { Body, Controller, Get, Headers, HttpCode, Post } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { z } from 'zod';
import { VisitsService } from './visits.service.js';

const visitSchema = z.object({
  visitorId: z.string().regex(/^[0-9a-f]{32}$/),
  referrer: z.string().max(2000).optional(),
  ref: z.string().max(200).optional(),
});

@Controller()
export class VisitsController {
  constructor(private readonly visits: VisitsService) {}

  @Public()
  @Post('visits')
  @HttpCode(204)
  record(
    @Body({ schema: visitSchema }) body: z.infer<typeof visitSchema>,
    @Headers('user-agent') userAgent: string | undefined,
    @Headers('cf-ipcountry') country: string | undefined,
  ) {
    return this.visits.record(body, userAgent, country);
  }

  @Get('admin/visits')
  stats() {
    return this.visits.stats();
  }
}
