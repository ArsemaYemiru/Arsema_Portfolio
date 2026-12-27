import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { RevalidateService } from '../revalidate/revalidate.service.js';
import { imageType } from '../portrait/portrait.service.js';

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_IMAGES = 12;

const bytes = { mimeType: true, data: true } as const;

/** Screenshots attached to a project. Stored in Postgres, like the CVs and the portrait. */
@Injectable()
export class ProjectImagesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly revalidate: RevalidateService,
  ) {}

  async add(projectId: string, file: { buffer: Buffer; size: number } | undefined) {
    if (!file) throw new BadRequestException('Attach an image in the "file" field');
    const mimeType = imageType(file.buffer);
    if (!mimeType) throw new BadRequestException('Only JPEG, PNG or WebP images can be uploaded');
    const project = await this.prisma.githubRepo.findUnique({
      where: { id: projectId },
      select: { status: true, _count: { select: { images: true } } },
    });
    if (!project) throw new NotFoundException('Project not found');
    if (project._count.images >= MAX_IMAGES) throw new BadRequestException(`A project can have up to ${MAX_IMAGES} pictures`);
    const image = await this.prisma.projectImage.create({
      data: { projectId, mimeType, size: file.size, data: new Uint8Array(file.buffer) },
      select: { id: true, size: true },
    });
    if (project.status === 'PUBLISHED') this.revalidate.trigger();
    return image;
  }

  async remove(projectId: string, id: string) {
    const { count } = await this.prisma.projectImage.deleteMany({ where: { id, projectId } });
    if (!count) throw new NotFoundException('Picture not found');
    this.revalidate.trigger();
  }

  /** Pictures go public with their project: a draft's are not served here. */
  async publicFile(id: string) {
    const image = await this.prisma.projectImage.findFirst({
      where: { id, project: { status: 'PUBLISHED', missing: false } },
      select: bytes,
    });
    if (!image) throw new NotFoundException('Picture not found');
    return image;
  }

  async adminFile(projectId: string, id: string) {
    const image = await this.prisma.projectImage.findFirst({ where: { id, projectId }, select: bytes });
    if (!image) throw new NotFoundException('Picture not found');
    return image;
  }
}
