import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma } from '../../generated/prisma/client';
import { MailService } from '../mail/mail.service';
import { CreateSubmissionDto } from './dto/submission.dto';
import {
  confirmation,
  escapeHtml,
  normalizeLocale,
} from '../mail/mail-templates';

@Injectable()
export class SubmissionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
  ) {}

  async create(dto: CreateSubmissionDto) {
    const submission = await this.prisma.contactSubmission.create({
      data: {
        kind: dto.kind,
        data: dto.data as Prisma.InputJsonValue,
        locale: dto.locale ?? 'fr',
      },
    });

    // Fire-and-forget email (never blocks the response). Two separate messages:
    // the staff notification to MAIL_TO, and a confirmation back to the sender.
    const label = dto.kind === 'quote' ? 'Demande de devis' : 'Contact';
    void this.mail.send(
      `${label} — site TS2I`,
      this.renderHtml(label, dto.data),
    );
    void this.sendConfirmation(dto);

    return { id: submission.id, success: true };
  }

  /**
   * Confirmation back to whoever filled the form, in the language they used.
   *
   * Deliberately silent on a missing/invalid email: the submission is already
   * saved and the staff notification already sent, so a bad address must not
   * surface as an error to the visitor. MailService swallows send failures too.
   */
  private async sendConfirmation(dto: CreateSubmissionDto): Promise<void> {
    const data = dto.data;
    const to = typeof data.email === 'string' ? data.email.trim() : '';
    // Cheap sanity check only — class-validator does not police the free-form
    // `data` blob, so this is the one gate before we hand an address to SMTP.
    if (!to || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) return;

    const locale = normalizeLocale(dto.locale);
    const str = (k: string): string =>
      typeof data[k] === 'string' ? data[k] : '';

    const { subject, html } = confirmation(
      dto.kind === 'quote' ? 'quote' : 'contact',
      locale,
      {
        name: str('name'),
        company: str('company'),
        phone: str('phone'),
        need: str('need'),
        deadline: str('deadline'),
        message: str('message'),
      },
    );

    await this.mail.send(subject, html, to);
  }

  list(kind?: string, status?: string) {
    return this.prisma.contactSubmission.findMany({
      where: {
        ...(kind ? { kind } : {}),
        ...(status ? { status } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  updateStatus(id: string, status: string) {
    return this.prisma.contactSubmission.update({
      where: { id },
      data: { status },
    });
  }

  remove(id: string) {
    return this.prisma.contactSubmission.delete({ where: { id } });
  }

  async counts() {
    const [total, unread] = await Promise.all([
      this.prisma.contactSubmission.count(),
      this.prisma.contactSubmission.count({ where: { status: 'NEW' } }),
    ]);
    return { total, unread };
  }

  private renderHtml(label: string, data: Record<string, unknown>): string {
    const rows = Object.entries(data)
      .map(
        ([k, v]) =>
          `<tr><td style="padding:6px 12px;font-weight:600;color:#141c4f">${escapeHtml(
            k,
          )}</td><td style="padding:6px 12px">${escapeHtml(String(v))}</td></tr>`,
      )
      .join('');
    return `<div style="font-family:Arial,sans-serif">
      <h2 style="color:#141c4f">${escapeHtml(label)}</h2>
      <table style="border-collapse:collapse">${rows}</table>
    </div>`;
  }
}
