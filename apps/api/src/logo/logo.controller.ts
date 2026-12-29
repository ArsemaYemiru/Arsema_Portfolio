import { Controller, Delete, Get, Header, HttpCode, Put, StreamableFile, UploadedFile, UseInterceptors } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { SkipThrottle } from '@nestjs/throttler';
import { FileInterceptor } from '@nestjs/platform-express';
import { LogoService, MAX_LOGO_BYTES } from './logo.service.js';

@Controller()
export class LogoController {
  constructor(private readonly logo: LogoService) {}

  /** The site requests /logo?v=<updatedAt>, so a new upload gets a new URL and caching is safe. */
  @Public()
  @SkipThrottle()
  @Get('logo')
  @Header('Cache-Control', 'public, max-age=86400')
  @Header('X-Content-Type-Options', 'nosniff')
  async image() {
    const l = await this.logo.file();
    return new StreamableFile(l.data, { type: l.mimeType, length: l.data.length, disposition: 'inline' });
  }

  @Get('admin/logo')
  async meta() {
    return { logo: await this.logo.meta() };
  }

  @Put('admin/logo')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_LOGO_BYTES, files: 1 } }))
  upload(@UploadedFile() file: { buffer: Buffer; size: number } | undefined) {
    return this.logo.upload(file);
  }

  @Delete('admin/logo')
  @HttpCode(204)
  remove() {
    return this.logo.remove();
  }
}
