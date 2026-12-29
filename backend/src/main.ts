import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // In production this process sits behind Caddy -> Angular SSR, so honour
  // X-Forwarded-* (real client IP / scheme). The rate limiter depends on this:
  // see src/common/throttler/client-ip.ts for how the visitor IP is recovered.
  app.set('trust proxy', true);

  app.setGlobalPrefix('api');

  // Allow media served from /uploads to be embedded by the frontend (different origin/port).
  app.use(helmet({ crossOriginResourcePolicy: false }));

  const origins = (process.env.CORS_ORIGIN ?? 'http://localhost:4200')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  app.enableCors({ origin: origins, credentials: true });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
    }),
  );

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port);
  // (No eslint-disable needed: `no-console` is not enabled in this config, and an
  // unused directive is itself a warning under CI's --max-warnings=0.)
  console.log(`TS2I API running on http://localhost:${port}/api`);
}

void bootstrap();
