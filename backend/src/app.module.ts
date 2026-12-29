import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { MailModule } from './modules/mail/mail.module';
import { AuthModule } from './modules/auth/auth.module';
import { PagesModule } from './modules/pages/pages.module';
import { SettingsModule } from './modules/settings/settings.module';
import { MediaModule } from './modules/media/media.module';
import { SubmissionsModule } from './modules/submissions/submissions.module';
import { ProjectsModule } from './modules/projects/projects.module';
import { UPLOAD_DIR } from './modules/media/media.service';
import { ProxyThrottlerGuard } from './common/throttler/proxy-throttler.guard';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    // Global rate limiting. The default bucket is generous enough that normal
    // browsing never notices it; tight per-route limits live on the sensitive
    // endpoints themselves (@Throttle on auth login, submissions, newsletter).
    ThrottlerModule.forRoot({
      throttlers: [{ name: 'default', ttl: 60_000, limit: 120 }],
    }),
    // Serve uploaded media at /uploads (not under the /api prefix).
    ServeStaticModule.forRoot({
      rootPath: UPLOAD_DIR,
      serveRoot: '/uploads',
    }),
    PrismaModule,
    MailModule,
    AuthModule,
    PagesModule,
    SettingsModule,
    MediaModule,
    SubmissionsModule,
    ProjectsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_GUARD, useClass: ProxyThrottlerGuard },
  ],
})
export class AppModule {}
