import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma } from '../../generated/prisma/client';
import {
  CreateSectionDto,
  ReorderSectionsDto,
  UpdatePageDto,
  UpdateSectionDto,
} from './dto/page.dto';

@Injectable()
export class PagesService {
  constructor(private readonly prisma: PrismaService) {}

  // ── Public ────────────────────────────────────────────────
  /** Minimal list of published pages (for navigation / sitemap). */
  listPublished() {
    return this.prisma.page.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { order: 'asc' },
      select: { id: true, slug: true, title: true, order: true },
    });
  }

  /** A published page with only its visible sections, ordered. Full multilingual content. */
  async getPublicBySlug(slug: string) {
    const page = await this.prisma.page.findFirst({
      where: { slug, status: 'PUBLISHED' },
      include: {
        sections: { where: { isVisible: true }, orderBy: { order: 'asc' } },
      },
    });
    if (!page) throw new NotFoundException(`Page '${slug}' not found`);
    return page;
  }

  // ── Admin ─────────────────────────────────────────────────
  listAll() {
    return this.prisma.page.findMany({
      orderBy: { order: 'asc' },
      include: { _count: { select: { sections: true } } },
    });
  }

  async getAdminById(id: string) {
    const page = await this.prisma.page.findUnique({
      where: { id },
      include: { sections: { orderBy: { order: 'asc' } } },
    });
    if (!page) throw new NotFoundException('Page not found');
    return page;
  }

  updatePage(id: string, dto: UpdatePageDto) {
    return this.prisma.page.update({
      where: { id },
      data: {
        title: dto.title as Prisma.InputJsonValue | undefined,
        seo: dto.seo as Prisma.InputJsonValue | undefined,
        status: dto.status,
        order: dto.order,
      },
    });
  }

  async addSection(pageId: string, dto: CreateSectionDto) {
    await this.getAdminById(pageId); // ensure exists
    const order =
      dto.order ?? (await this.prisma.section.count({ where: { pageId } }));
    return this.prisma.section.create({
      data: {
        pageId,
        type: dto.type,
        content: dto.content as Prisma.InputJsonValue,
        order,
        isVisible: dto.isVisible ?? true,
      },
    });
  }

  updateSection(id: string, dto: UpdateSectionDto) {
    return this.prisma.section.update({
      where: { id },
      data: {
        type: dto.type,
        content: dto.content as Prisma.InputJsonValue | undefined,
        isVisible: dto.isVisible,
      },
    });
  }

  deleteSection(id: string) {
    return this.prisma.section.delete({ where: { id } });
  }

  async reorderSections(pageId: string, dto: ReorderSectionsDto) {
    await this.prisma.$transaction(
      dto.orderedIds.map((id, index) =>
        this.prisma.section.update({ where: { id }, data: { order: index } }),
      ),
    );
    return this.getAdminById(pageId);
  }
}
