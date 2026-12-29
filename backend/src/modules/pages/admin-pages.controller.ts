import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { PagesService } from './pages.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import {
  CreateSectionDto,
  ReorderSectionsDto,
  UpdatePageDto,
  UpdateSectionDto,
} from './dto/page.dto';

/** Admin CMS management of pages and their sections. Requires JWT. */
@UseGuards(JwtAuthGuard)
@Controller('admin/pages')
export class AdminPagesController {
  constructor(private readonly pages: PagesService) {}

  @Get()
  list() {
    return this.pages.listAll();
  }

  @Get(':id')
  byId(@Param('id') id: string) {
    return this.pages.getAdminById(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdatePageDto) {
    return this.pages.updatePage(id, dto);
  }

  @Post(':id/sections')
  addSection(@Param('id') id: string, @Body() dto: CreateSectionDto) {
    return this.pages.addSection(id, dto);
  }

  @Patch(':id/sections/reorder')
  reorder(@Param('id') id: string, @Body() dto: ReorderSectionsDto) {
    return this.pages.reorderSections(id, dto);
  }

  @Patch('sections/:sectionId')
  updateSection(
    @Param('sectionId') sectionId: string,
    @Body() dto: UpdateSectionDto,
  ) {
    return this.pages.updateSection(sectionId, dto);
  }

  @Delete('sections/:sectionId')
  deleteSection(@Param('sectionId') sectionId: string) {
    return this.pages.deleteSection(sectionId);
  }
}
