import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma } from '../../generated/prisma/client';
import { validateLocalization } from './localization';

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  /** All settings as a single keyed object: { identity: {...}, navigation: {...}, ... }. */
  async getAll(): Promise<Record<string, unknown>> {
    const rows = await this.prisma.siteSetting.findMany();
    return rows.reduce<Record<string, unknown>>((acc, row) => {
      acc[row.key] = row.value;
      return acc;
    }, {});
  }

  async getByKey(key: string): Promise<unknown> {
    const row = await this.prisma.siteSetting.findUnique({ where: { key } });
    return row?.value ?? null;
  }

  async upsert(key: string, value: Record<string, unknown>) {
    if (key === 'localization') value = validateLocalization(value);
    return this.prisma.siteSetting.upsert({
      where: { key },
      create: { key, value: value as Prisma.InputJsonValue },
      update: { value: value as Prisma.InputJsonValue },
    });
  }
}
