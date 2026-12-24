import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { FileInterceptor } from '@nestjs/platform-express';
import { z } from 'zod';
import { CvService, MAX_CV_BYTES } from './cv.service.js';

/** The parts of Multer's in-memory file the service uses. */
type UploadedPdf = { buffer: Buffer; originalname: string; size: number };

const id = z.string().min(1).max(64);
const labelSchema = z.object({ label: z.string().trim().min(1).max(120) });
const uploadSchema = z.object({ label: z.string().trim().max(120).optional() });
const fileQuery = z.object({ download: z.stringbool().default(false) });

function asFile(cv: { fileName: string; mimeType: string; data: Uint8Array }, download: boolean) {
  const name = cv.fileName.replace(/"/g, '');
  return new StreamableFile(cv.data, {
    type: cv.mimeType,
    disposition: `${download ? 'attachment' : 'inline'}; filename="${name}"`,
    length: cv.data.length,
  });
}

@Controller()
export class CvController {
  constructor(private readonly cvs: CvService) {}

  // ---- public ----
  @Public()
  @Get('cv')
  async published() {
    return { cv: await this.cvs.published() };
  }

  @Public()
  @Get('cv/file')
  @Header('Cache-Control', 'no-store')
  @Header('X-Content-Type-Options', 'nosniff')
  async publishedFile(@Query({ schema: fileQuery }) q: z.infer<typeof fileQuery>) {
    return asFile(await this.cvs.file({ published: true }), q.download);
  }

  // ---- admin ----
  @Get('admin/cvs')
  list() {
    return this.cvs.list();
  }

  @Post('admin/cvs')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_CV_BYTES, files: 1 } }))
  upload(@UploadedFile() file: UploadedPdf | undefined, @Body({ schema: uploadSchema }) body: z.infer<typeof uploadSchema>) {
    return this.cvs.upload(file, body.label);
  }

  @Get('admin/cvs/:id/file')
  @Header('Cache-Control', 'no-store')
  async file(@Param('id', { schema: id }) cvId: string) {
    return asFile(await this.cvs.file({ id: cvId }), false);
  }

  @Patch('admin/cvs/:id')
  rename(@Param('id', { schema: id }) cvId: string, @Body({ schema: labelSchema }) body: z.infer<typeof labelSchema>) {
    return this.cvs.rename(cvId, body.label);
  }

  @Post('admin/cvs/:id/publish')
  @HttpCode(200)
  publish(@Param('id', { schema: id }) cvId: string) {
    return this.cvs.publish(cvId);
  }

  @Post('admin/cvs/:id/unpublish')
  @HttpCode(204)
  unpublish(@Param('id', { schema: id }) cvId: string) {
    return this.cvs.unpublish(cvId);
  }

  @Delete('admin/cvs/:id')
  @HttpCode(204)
  remove(@Param('id', { schema: id }) cvId: string) {
    return this.cvs.remove(cvId);
  }
}
