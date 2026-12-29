import 'dotenv/config';
import { defineConfig, env } from 'prisma/config';

// Prisma 7 configuration. The connection URL lives here (not in schema.prisma) and is
// used by the Prisma CLI for migrations. At runtime the app connects via the pg driver
// adapter (see src/prisma/prisma.service.ts). See docs/ARCHITECTURE.md.
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'ts-node prisma/seed.ts',
  },
  datasource: {
    url: env('DATABASE_URL'),
  },
});
