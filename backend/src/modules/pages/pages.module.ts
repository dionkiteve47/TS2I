import { Module } from '@nestjs/common';
import { PagesService } from './pages.service';
import { PagesController } from './pages.controller';
import { AdminPagesController } from './admin-pages.controller';

@Module({
  providers: [PagesService],
  controllers: [PagesController, AdminPagesController],
  exports: [PagesService],
})
export class PagesModule {}
