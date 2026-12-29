import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma } from '../../generated/prisma/client';
import {
  CreateProjectDto,
  ReorderProjectsDto,
  UpdateProjectDto,
} from './dto/project.dto';

const json = (v: unknown) => v as Prisma.InputJsonValue;
const optJson = (v: unknown) => (v === undefined ? undefined : json(v));

const ORDER: Prisma.ProjectOrderByWithRelationInput[] = [
  { order: 'asc' },
  { createdAt: 'desc' },
];

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  // ── Public ────────────────────────────────────────────────
  /** Published projects; optional category / featured filters and a cap. */
  listPublished(opts: {
    category?: string;
    featured?: boolean;
    limit?: number;
  }) {
    return this.prisma.project.findMany({
      where: {
        isPublished: true,
        ...(opts.category ? { category: opts.category } : {}),
        ...(opts.featured ? { featured: true } : {}),
      },
      orderBy: ORDER,
      take: opts.limit && opts.limit > 0 ? Math.min(opts.limit, 60) : undefined,
    });
  }

  /** One published project plus the next one (wraps) for the case-study footer. */
  async getPublicBySlug(slug: string) {
    const project = await this.prisma.project.findFirst({
      where: { slug, isPublished: true },
    });
    if (!project) throw new NotFoundException(`Project '${slug}' not found`);
    const all = await this.prisma.project.findMany({
      where: { isPublished: true },
      orderBy: ORDER,
      select: { slug: true, title: true, coverImage: true, category: true },
    });
    const i = all.findIndex((p) => p.slug === slug);
    const next = all.length > 1 ? all[(i + 1) % all.length] : null;
    return { ...project, next };
  }

  // ── Admin ─────────────────────────────────────────────────
  listAll() {
    return this.prisma.project.findMany({ orderBy: ORDER });
  }

  async getById(id: string) {
    const project = await this.prisma.project.findUnique({ where: { id } });
    if (!project) throw new NotFoundException('Project not found');
    return project;
  }

  async create(dto: CreateProjectDto) {
    await this.assertSlugFree(dto.slug);
    const order = dto.order ?? (await this.prisma.project.count());
    return this.prisma.project.create({
      data: {
        ...this.optional(dto),
        slug: dto.slug,
        title: json(dto.title),
        category: dto.category,
        order,
      },
    });
  }

  async update(id: string, dto: UpdateProjectDto) {
    await this.getById(id);
    if (dto.slug) await this.assertSlugFree(dto.slug, id);
    return this.prisma.project.update({
      where: { id },
      data: {
        ...this.optional(dto),
        slug: dto.slug,
        title: optJson(dto.title),
        category: dto.category,
        order: dto.order,
      },
    });
  }

  async remove(id: string) {
    await this.getById(id);
    return this.prisma.project.delete({ where: { id } });
  }

  async reorder(dto: ReorderProjectsDto) {
    await this.prisma.$transaction(
      dto.orderedIds.map((id, index) =>
        this.prisma.project.update({ where: { id }, data: { order: index } }),
      ),
    );
    return this.listAll();
  }

  /** Fields shared by create and update; `undefined` leaves a column untouched. */
  private optional(dto: UpdateProjectDto) {
    return {
      sector: optJson(dto.sector),
      client: dto.client,
      year: dto.year,
      summary: optJson(dto.summary),
      challenge: optJson(dto.challenge),
      solution: optJson(dto.solution),
      specs: optJson(dto.specs),
      coverImage: dto.coverImage,
      gallery: optJson(dto.gallery),
      featured: dto.featured,
      isPublished: dto.isPublished,
    };
  }

  private async assertSlugFree(slug: string, exceptId?: string) {
    const clash = await this.prisma.project.findUnique({ where: { slug } });
    if (clash && clash.id !== exceptId) {
      throw new ConflictException(
        `A project already uses the address '${slug}'`,
      );
    }
  }
}
