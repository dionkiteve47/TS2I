import { Module } from '@nestjs/common';
import { SubmissionsService } from './submissions.service';
import {
  AdminSubmissionsController,
  SubmissionsController,
} from './submissions.controller';

@Module({
  providers: [SubmissionsService],
  controllers: [SubmissionsController, AdminSubmissionsController],
})
export class SubmissionsModule {}
