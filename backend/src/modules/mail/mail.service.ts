import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

/**
 * Best-effort transactional email via SMTP. If SMTP env vars are not set, emails are
 * skipped with a warning (keeps local dev friction-free). See backend/.env.example.
 *
 * Production is OVH Zimbra (smtp.mail.ovh.net:465, implicit TLS). Two OVH quirks the
 * config below guards against:
 *   • port 465 needs `secure: true` — with STARTTLS settings the handshake hangs
 *     rather than failing fast, so a mismatch is logged loudly at boot;
 *   • OVH rejects a From: address that is not the authenticated mailbox.
 */
@Injectable()
export class MailService implements OnModuleInit {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter | null = null;

  constructor(private readonly config: ConfigService) {
    const host = this.config.get<string>('SMTP_HOST')?.trim();
    if (!host) {
      this.logger.warn(
        'SMTP not configured (SMTP_HOST empty) — notification emails will be skipped.',
      );
      return;
    }

    const user = this.config.get<string>('SMTP_USER')?.trim();
    const pass = this.config.get<string>('SMTP_PASSWORD');
    // A host with no credentials builds a transport that looks healthy but fails on
    // every send. Treat it as unconfigured so the warning appears at boot instead.
    if (user && !pass) {
      this.logger.error(
        `SMTP_USER is set (${user}) but SMTP_PASSWORD is empty — emails will be skipped.`,
      );
      return;
    }

    const port = Number(this.config.get<string>('SMTP_PORT') ?? '465');
    const secure = this.config.get<string>('SMTP_SECURE') === 'true';
    if (port === 465 && !secure) {
      this.logger.warn(
        'SMTP_PORT=465 with SMTP_SECURE=false — port 465 requires implicit TLS. Set SMTP_SECURE=true.',
      );
    }

    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: user ? { user, pass } : undefined,
    });
    this.logger.log(
      `SMTP transport configured: ${host}:${port} (secure=${secure}, user=${user ?? 'none'})`,
    );
  }

  /**
   * Verify credentials at boot so a bad password surfaces in the startup log rather
   * than silently on the first contact-form submission. Never throws: mail stays
   * best-effort and must not block the API from starting.
   */
  async onModuleInit(): Promise<void> {
    if (!this.transporter) return;
    try {
      await this.transporter.verify();
      this.logger.log(
        'SMTP connection verified — notification emails are live.',
      );
    } catch (error) {
      this.logger.error(
        `SMTP verification failed — emails will not send: ${String(error)}`,
      );
    }
  }

  async send(subject: string, html: string, to?: string): Promise<void> {
    const recipient = to ?? this.config.get<string>('MAIL_TO');
    if (!this.transporter || !recipient) {
      this.logger.warn(`Email skipped (no transport/recipient): "${subject}"`);
      return;
    }
    try {
      await this.transporter.sendMail({
        // OVH requires From: to match the authenticated mailbox; fall back to
        // SMTP_USER so a missing MAIL_FROM does not get the message rejected.
        from:
          this.config.get<string>('MAIL_FROM') ??
          this.config.get<string>('SMTP_USER'),
        to: recipient,
        subject,
        html,
      });
      this.logger.log(`Email sent: "${subject}" → ${recipient}`);
    } catch (error) {
      this.logger.error(`Failed to send email "${subject}": ${String(error)}`);
    }
  }
}
