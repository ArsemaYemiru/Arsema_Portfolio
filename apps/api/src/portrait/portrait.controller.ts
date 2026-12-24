import { Body, Controller, Delete, Get, Header, HttpCode, Patch, Put, StreamableFile, UploadedFile, UseInterceptors } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { SkipThrottle } from '@nestjs/throttler';
import { FileInterceptor } from '@nestjs/platform-express';
import { z } from 'zod';
import { MAX_PORTRAIT_BYTES, PortraitService } from './portrait.service.js';

const altSchema = z.object({ alt: z.string().trim().min(2).max(160) });

@Controller()
export class PortraitController {
  constructor(private readonly portrait: PortraitService) {}

  /** The site requests /portrait?v=<updatedAt>, so a new upload gets a new URL and caching is safe. */
  @Public()
  @SkipThrottle()
  @Get('portrait')
  @Header('Cache-Control', 'public, max-age=86400')
  @Header('X-Content-Type-Options', 'nosniff')
  async image() {
    const p = await this.portrait.file();
    return new StreamableFile(p.data, { type: p.mimeType, length: p.data.length, disposition: 'inline' });
  }

  @Get('admin/portrait')
  async meta() {
    return { portrait: await this.portrait.meta() };
  }

  @Put('admin/portrait')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_PORTRAIT_BYTES, files: 1 } }))
  upload(@UploadedFile() file: { buffer: Buffer; size: number } | undefined) {
    return this.portrait.upload(file);
  }

  @Patch('admin/portrait')
  setAlt(@Body({ schema: altSchema }) body: z.infer<typeof altSchema>) {
    return this.portrait.setAlt(body.alt);
  }

  @Delete('admin/portrait')
  @HttpCode(204)
  remove() {
    return this.portrait.remove();
  }
}
