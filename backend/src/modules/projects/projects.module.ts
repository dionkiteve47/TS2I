import { Module } from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { ProjectsController } from './projects.controller';
import { AdminProjectsController } from './admin-projects.controller';

@Module({
  providers: [ProjectsService],
  controllers: [ProjectsController, AdminProjectsController],
})
export class ProjectsModule {}
