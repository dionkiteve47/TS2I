import { Controller, Get, Param, Query } from '@nestjs/common';
import { ProjectsService } from './projects.service';

/** Public, unauthenticated read access to published réalisations. */
@Controller('projects')
export class ProjectsController {
  constructor(private readonly projects: ProjectsService) {}

  @Get()
  list(
    @Query('category') category?: string,
    @Query('featured') featured?: string,
    @Query('limit') limit?: string,
  ) {
    return this.projects.listPublished({
      category: category || undefined,
      featured: featured === 'true' || featured === '1',
      limit: limit ? Number(limit) : undefined,
    });
  }

  @Get(':slug')
  bySlug(@Param('slug') slug: string) {
    return this.projects.getPublicBySlug(slug);
  }
}
