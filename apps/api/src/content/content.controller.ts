import { BadRequestException, Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { SkipThrottle } from '@nestjs/throttler';
import { z } from 'zod';
import { ContentService } from './content.service.js';
import {
  contentKeySchema,
  contentSchemas,
  experienceSchema,
  reorderSchema,
  updateExperienceSchema,
  type ExperienceInput,
  type ContentKey,
  type ExperienceUpdate,
} from './content.schemas.js';

const id = z.string().min(1).max(64);

@Controller()
export class ContentController {
  constructor(private readonly content: ContentService) {}

  @Public()
  @SkipThrottle()
  @Get('content')
  publicContent() {
    return this.content.publicContent();
  }

  @Get('admin/content')
  adminContent() {
    return this.content.adminContent();
  }

  @Put('admin/content/:key')
  setContent(@Param('key', { schema: contentKeySchema }) key: ContentKey, @Body() body: unknown) {
    const parsed = contentSchemas[key].safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`));
    }
    return this.content.setContent(key, parsed.data);
  }

  @Get('admin/experience')
  listExperience() {
    return this.content.listExperience();
  }

  @Post('admin/experience')
  createExperience(@Body({ schema: experienceSchema }) body: ExperienceInput) {
    return this.content.createExperience(body);
  }

  @Put('admin/experience/order')
  reorder(@Body({ schema: reorderSchema }) body: z.infer<typeof reorderSchema>) {
    return this.content.reorderExperience(body.ids);
  }

  @Patch('admin/experience/:id')
  updateExperience(@Param('id', { schema: id }) expId: string, @Body({ schema: updateExperienceSchema }) body: ExperienceUpdate) {
    return this.content.updateExperience(expId, body);
  }

  @Delete('admin/experience/:id')
  @HttpCode(204)
  removeExperience(@Param('id', { schema: id }) expId: string) {
    return this.content.removeExperience(expId);
  }
}
