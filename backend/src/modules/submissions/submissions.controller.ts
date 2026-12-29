import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { SubmissionsService } from './submissions.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateSubmissionDto, UpdateSubmissionDto } from './dto/submission.dto';

/** Public endpoint used by the Contact and pré-inscription forms. */
@Controller('submissions')
export class SubmissionsController {
  constructor(private readonly submissions: SubmissionsService) {}

  /**
   * Public, unauthenticated, and it sends mail — so it is the obvious spam
   * target. 5 per hour per IP: a parent submits the contact form or the
   * pre-registration form once, maybe twice if they mistype an address.
   */
  @Throttle({ default: { ttl: 3_600_000, limit: 5 } })
  @Post()
  create(@Body() dto: CreateSubmissionDto) {
    return this.submissions.create(dto);
  }
}

/** Admin inbox for submissions. */
@UseGuards(JwtAuthGuard)
@Controller('admin/submissions')
export class AdminSubmissionsController {
  constructor(private readonly submissions: SubmissionsService) {}

  @Get()
  list(@Query('kind') kind?: string, @Query('status') status?: string) {
    return this.submissions.list(kind, status);
  }

  @Get('counts')
  counts() {
    return this.submissions.counts();
  }

  @Patch(':id')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateSubmissionDto) {
    return this.submissions.updateStatus(id, dto.status);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.submissions.remove(id);
  }
}
