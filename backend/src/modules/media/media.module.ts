import { Module, OnModuleInit } from '@nestjs/common';
import { mkdirSync } from 'node:fs';
import { MediaService, UPLOAD_DIR } from './media.service';
import { MediaController } from './media.controller';

@Module({
  providers: [MediaService],
  controllers: [MediaController],
  exports: [MediaService],
})
export class MediaModule implements OnModuleInit {
  onModuleInit(): void {
    // Ensure the uploads directory exists on startup.
    mkdirSync(UPLOAD_DIR, { recursive: true });
  }
}
