import { Injectable, NotFoundException } from '@nestjs/common';
import { existsSync } from 'node:fs';
import { unlink } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { Prisma } from '../../generated/prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

export const UPLOAD_DIR = resolve(process.env.UPLOAD_DIR ?? 'uploads');

@Injectable()
export class MediaService {
  constructor(private readonly prisma: PrismaService) {}

  createFromFile(file: Express.Multer.File, alt?: Record<string, unknown>) {
    return this.prisma.mediaAsset.create({
      data: {
        filename: file.filename,
        path: `/uploads/${file.filename}`,
        mime: file.mimetype,
        size: file.size,
        // The cast is REQUIRED, not decoration: `alt` is a Prisma Json column, whose input
        // type is InputJsonValue, and a plain Record<string, unknown> does not satisfy it.
        // `eslint --fix` will happily strip a bare `as object` here and break the build —
        // InputJsonValue is the honest type, so it survives the linter.
        alt: (alt ?? {}) as Prisma.InputJsonValue,
      },
    });
  }

  list() {
    return this.prisma.mediaAsset.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async remove(id: string) {
    const asset = await this.prisma.mediaAsset.findUnique({ where: { id } });
    if (!asset) throw new NotFoundException('Media not found');
    const filePath = join(UPLOAD_DIR, asset.filename);
    if (existsSync(filePath)) {
      await unlink(filePath).catch(() => undefined);
    }
    await this.prisma.mediaAsset.delete({ where: { id } });
    return { success: true };
  }
}
