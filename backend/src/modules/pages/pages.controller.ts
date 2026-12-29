import { Controller, Get, Param } from '@nestjs/common';
import { PagesService } from './pages.service';

/** Public, unauthenticated read access to published pages. */
@Controller('pages')
export class PagesController {
  constructor(private readonly pages: PagesService) {}

  @Get()
  list() {
    return this.pages.listPublished();
  }

  @Get(':slug')
  bySlug(@Param('slug') slug: string) {
    return this.pages.getPublicBySlug(slug);
  }
}
