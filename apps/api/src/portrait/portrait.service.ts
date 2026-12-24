import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { RevalidateService } from '../revalidate/revalidate.service.js';
import { heroPanelSchema } from '../content/content.schemas.js';

export const MAX_PORTRAIT_BYTES = 5 * 1024 * 1024;
const ID = 'portrait';
const meta = { alt: true, mimeType: true, size: true, updatedAt: true } as const;

/** The image type from its first bytes, or null. The browser-sent type is never trusted. */
export function imageType(b: Uint8Array): 'image/jpeg' | 'image/png' | 'image/webp' | null {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 && b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a) return 'image/png';
  if (b.length > 12 && String.fromCharCode(...b.subarray(0, 4)) === 'RIFF' && String.fromCharCode(...b.subarray(8, 12)) === 'WEBP') return 'image/webp';
  return null;
}

@Injectable()
export class PortraitService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly revalidate: RevalidateService,
  ) {}

  meta() {
    return this.prisma.portrait.findUnique({ where: { id: ID }, select: meta });
  }

  async upload(file: { buffer: Buffer; size: number } | undefined) {
    if (!file) throw new BadRequestException('Attach an image in the "file" field');
    if (file.size > MAX_PORTRAIT_BYTES) throw new BadRequestException('The image is larger than 5 MB');
    const mimeType = imageType(file.buffer);
    if (!mimeType) throw new BadRequestException('Only JPEG, PNG or WebP images can be uploaded');
    const data = new Uint8Array(file.buffer);
    const saved = await this.prisma.portrait.upsert({
      where: { id: ID },
      create: { id: ID, mimeType, size: file.size, data },
      update: { mimeType, size: file.size, data },
      select: meta,
    });
    this.revalidate.trigger();
    return saved;
  }

  async setAlt(alt: string) {
    const { count } = await this.prisma.portrait.updateMany({ where: { id: ID }, data: { alt } });
    if (!count) throw new NotFoundException('No photo uploaded');
    this.revalidate.trigger();
    return this.meta();
  }

  /** Removes the photo and switches the hero back off it, in one transaction. */
  async remove() {
    await this.prisma.$transaction(async (tx) => {
      const { count } = await tx.portrait.deleteMany({ where: { id: ID } });
      if (!count) throw new NotFoundException('No photo uploaded');
      const row = await tx.siteContent.findUnique({ where: { key: 'heroPanel' } });
      const panel = heroPanelSchema.safeParse(row?.value);
      if (panel.success && panel.data.showPhoto) {
        await tx.siteContent.update({ where: { key: 'heroPanel' }, data: { value: { ...panel.data, showPhoto: false } } });
      }
    });
    this.revalidate.trigger();
  }

  async file() {
    const p = await this.prisma.portrait.findUnique({ where: { id: ID }, select: { mimeType: true, data: true } });
    if (!p) throw new NotFoundException('No photo');
    return p;
  }
}
