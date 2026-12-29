import {
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { randomUUID } from 'node:crypto';
import { extname } from 'node:path';
import { MediaService, UPLOAD_DIR } from './media.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

const MAX_MB = Number(process.env.MAX_UPLOAD_MB ?? '10');

@UseGuards(JwtAuthGuard)
@Controller('admin/media')
export class MediaController {
  constructor(private readonly media: MediaService) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: UPLOAD_DIR,
        filename: (_req, file, cb) =>
          cb(
            null,
            `${randomUUID()}${extname(file.originalname).toLowerCase()}`,
          ),
      }),
      limits: { fileSize: MAX_MB * 1024 * 1024 },
      fileFilter: (_req, file, cb) =>
        cb(null, /^(image|video)\//.test(file.mimetype)),
    }),
  )
  upload(@UploadedFile() file: Express.Multer.File) {
    return this.media.createFromFile(file);
  }

  @Get()
  list() {
    return this.media.list();
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.media.remove(id);
  }
}
