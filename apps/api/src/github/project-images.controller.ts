import { Controller, Delete, Get, Header, HttpCode, Param, Post, StreamableFile, UploadedFile, UseInterceptors } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { SkipThrottle } from '@nestjs/throttler';
import { FileInterceptor } from '@nestjs/platform-express';
import { z } from 'zod';
import { MAX_IMAGE_BYTES, ProjectImagesService } from './project-images.service.js';

const id = z.string().min(1).max(64);

function stream(image: { mimeType: string; data: Uint8Array }) {
  return new StreamableFile(image.data, { type: image.mimeType, length: image.data.length, disposition: 'inline' });
}

@Controller()
export class ProjectImagesController {
  constructor(private readonly images: ProjectImagesService) {}

  /** An image never changes under its id, so caching is safe. */
  @Public()
  @SkipThrottle()
  @Get('projects/images/:imageId')
  @Header('Cache-Control', 'public, max-age=86400')
  @Header('X-Content-Type-Options', 'nosniff')
  async publicImage(@Param('imageId', { schema: id }) imageId: string) {
    return stream(await this.images.publicFile(imageId));
  }

  @SkipThrottle()
  @Get('admin/repos/:id/images/:imageId')
  @Header('Cache-Control', 'private, max-age=86400')
  @Header('X-Content-Type-Options', 'nosniff')
  async adminImage(@Param('id', { schema: id }) projectId: string, @Param('imageId', { schema: id }) imageId: string) {
    return stream(await this.images.adminFile(projectId, imageId));
  }

  /** One picture per request, so a failed upload never loses the ones before it. */
  @Post('admin/repos/:id/images')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_IMAGE_BYTES, files: 1 } }))
  add(@Param('id', { schema: id }) projectId: string, @UploadedFile() file: { buffer: Buffer; size: number } | undefined) {
    return this.images.add(projectId, file);
  }

  @Delete('admin/repos/:id/images/:imageId')
  @HttpCode(204)
  remove(@Param('id', { schema: id }) projectId: string, @Param('imageId', { schema: id }) imageId: string) {
    return this.images.remove(projectId, imageId);
  }
}
