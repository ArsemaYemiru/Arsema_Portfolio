import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { RevalidateService } from '../revalidate/revalidate.service.js';

export const MAX_CV_BYTES = 10 * 1024 * 1024;

const meta = {
  id: true,
  label: true,
  fileName: true,
  mimeType: true,
  size: true,
  published: true,
  uploadedAt: true,
  updatedAt: true,
} as const;

export function isPdf(buffer: Uint8Array): boolean {
  // "%PDF-"
  return buffer.length > 5 && buffer[0] === 0x25 && buffer[1] === 0x50 && buffer[2] === 0x44 && buffer[3] === 0x46 && buffer[4] === 0x2d;
}

function safeFileName(name: string): string {
  const base = name.replace(/\.pdf$/i, '').replace(/[^\w.\- ]+/g, '').trim().slice(0, 80) || 'cv';
  return `${base}.pdf`;
}

@Injectable()
export class CvService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly revalidate: RevalidateService,
  ) {}

  list() {
    return this.prisma.cv.findMany({ select: meta, orderBy: { uploadedAt: 'desc' } });
  }

  async upload(file: { buffer: Buffer; originalname: string; size: number } | undefined, label: string | undefined) {
    if (!file) throw new BadRequestException('Attach a PDF file in the "file" field');
    if (file.size > MAX_CV_BYTES) throw new BadRequestException('The file is larger than 10 MB');
    if (!isPdf(file.buffer)) throw new BadRequestException('Only PDF files can be uploaded');
    const fileName = safeFileName(file.originalname);
    return this.prisma.cv.create({
      data: {
        label: label?.trim() || fileName.replace(/\.pdf$/, ''),
        fileName,
        mimeType: 'application/pdf',
        size: file.size,
        data: new Uint8Array(file.buffer),
      },
      select: meta,
    });
  }

  async rename(id: string, label: string) {
    const { count } = await this.prisma.cv.updateMany({ where: { id }, data: { label } });
    if (!count) throw new NotFoundException('CV not found');
    this.revalidate.trigger();
    return this.prisma.cv.findUniqueOrThrow({ where: { id }, select: meta });
  }

  /** Publishes one CV and unpublishes every other, atomically. */
  async publish(id: string) {
    const cv = await this.prisma.$transaction(async (tx) => {
      const exists = await tx.cv.findUnique({ where: { id }, select: { id: true } });
      if (!exists) throw new NotFoundException('CV not found');
      await tx.cv.updateMany({ where: { published: true, NOT: { id } }, data: { published: false } });
      return tx.cv.update({ where: { id }, data: { published: true }, select: meta });
    });
    this.revalidate.trigger();
    return cv;
  }

  async unpublish(id: string) {
    const { count } = await this.prisma.cv.updateMany({ where: { id }, data: { published: false } });
    if (!count) throw new NotFoundException('CV not found');
    this.revalidate.trigger();
  }

  async remove(id: string) {
    const removed = await this.prisma.cv.deleteMany({ where: { id } });
    if (!removed.count) throw new NotFoundException('CV not found');
    this.revalidate.trigger();
  }

  published() {
    return this.prisma.cv.findFirst({
      where: { published: true },
      select: { id: true, label: true, fileName: true, size: true, updatedAt: true },
    });
  }

  async file(where: { id: string } | { published: true }) {
    const cv = await this.prisma.cv.findFirst({ where, select: { fileName: true, mimeType: true, data: true } });
    if (!cv) throw new NotFoundException('No CV available');
    return cv;
  }
}
