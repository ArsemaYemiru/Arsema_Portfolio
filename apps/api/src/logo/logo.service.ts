import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { imageType } from '../portrait/portrait.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { RevalidateService } from '../revalidate/revalidate.service.js';

export const MAX_LOGO_BYTES = 2 * 1024 * 1024;
const ID = 'logo';
const meta = { mimeType: true, size: true, updatedAt: true } as const;

/** The logo shown in the headers and browser tab. The dashboard sends it as a small PNG, whatever was picked. */
@Injectable()
export class LogoService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly revalidate: RevalidateService,
  ) {}

  /** Null means the site's original logo is in use. */
  meta() {
    return this.prisma.logo.findUnique({ where: { id: ID }, select: meta });
  }

  async upload(file: { buffer: Buffer; size: number } | undefined) {
    if (!file) throw new BadRequestException('Attach an image in the "file" field');
    const mimeType = imageType(file.buffer);
    // SVG is refused on purpose: served from this origin it could run scripts.
    if (!mimeType) throw new BadRequestException('Only PNG, WebP or JPEG images can be saved');
    const data = new Uint8Array(file.buffer);
    const saved = await this.prisma.logo.upsert({
      where: { id: ID },
      create: { id: ID, mimeType, size: file.size, data },
      update: { mimeType, size: file.size, data },
      select: meta,
    });
    this.revalidate.trigger();
    return saved;
  }

  /** Goes back to the original logo. */
  async remove() {
    await this.prisma.logo.deleteMany({ where: { id: ID } });
    this.revalidate.trigger();
  }

  async file() {
    const logo = await this.prisma.logo.findUnique({ where: { id: ID }, select: { mimeType: true, data: true } });
    if (!logo) throw new NotFoundException('No logo uploaded');
    return logo;
  }
}
