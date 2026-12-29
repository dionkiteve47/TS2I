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
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ProjectsService } from './projects.service';
import {
  CreateProjectDto,
  ReorderProjectsDto,
  UpdateProjectDto,
} from './dto/project.dto';

/** Admin CMS management of the réalisations portfolio. Requires JWT. */
@UseGuards(JwtAuthGuard)
@Controller('admin/projects')
export class AdminProjectsController {
  constructor(private readonly projects: ProjectsService) {}

  @Get()
  list() {
    return this.projects.listAll();
  }

  // Declared before ':id' so "reorder" is never captured as an id.
  @Patch('reorder')
  reorder(@Body() dto: ReorderProjectsDto) {
    return this.projects.reorder(dto);
  }

  @Get(':id')
  byId(@Param('id') id: string) {
    return this.projects.getById(id);
  }

  @Post()
  create(@Body() dto: CreateProjectDto) {
    return this.projects.create(dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateProjectDto) {
    return this.projects.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.projects.remove(id);
  }
}
