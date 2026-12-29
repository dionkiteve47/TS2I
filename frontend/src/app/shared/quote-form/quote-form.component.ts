import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { LanguageService } from '../../core/language.service';
import { LocalizePipe } from '../../core/localize.pipe';
import { ButtonComponent } from '../ui/button/button.component';
import { IconComponent } from '../ui/icon/icon.component';

const L = (en: string, fr: string, ar: string) => ({ en, fr, ar });

/** What the visitor needs — stored as the human label of the chosen option. */
const NEEDS = [
  L('Special machine', 'Machine spéciale', 'آلة خاصة'),
  L('Industrial automation', 'Automatisme industriel', 'أتمتة صناعية'),
  L('Maintenance / breakdown', 'Maintenance / panne', 'صيانة / عطل'),
  L('Laser cutting or engraving', 'Découpe ou gravure laser', 'قصّ أو نقش بالليزر'),
  L('Something else', 'Autre besoin', 'حاجة أخرى'),
];

/**
 * Quote request (submission kind `quote`). Status lives in signals: the app is
 * zoneless, so a plain field set inside subscribe() would never re-render.
 */
@Component({
  selector: 'app-quote-form',
  imports: [ReactiveFormsModule, LocalizePipe, ButtonComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './quote-form.component.html',
  styleUrl: './quote-form.component.scss',
})
export class QuoteFormComponent {
  private readonly api = inject(ApiService);
  private readonly lang = inject(LanguageService);
  private readonly fb = inject(FormBuilder);

  readonly title = input<any>(null);

  readonly needs = NEEDS;
  readonly status = signal<'idle' | 'sending' | 'sent' | 'error'>('idle');
  readonly triedSubmit = signal(false);

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(120)]],
    company: ['', Validators.maxLength(120)],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(/^[+\d\s().-]{6,24}$/)]],
    need: [0],
    deadline: ['', Validators.maxLength(80)],
    message: ['', [Validators.required, Validators.maxLength(4000)]],
  });

  readonly t = {
    name: L('Full name', 'Nom et prénom', 'الاسم الكامل'),
    company: L('Company', 'Société', 'الشركة'),
    email: L('Email', 'E-mail', 'البريد الإلكتروني'),
    phone: L('Phone', 'Téléphone', 'الهاتف'),
    need: L('Your need', 'Votre besoin', 'حاجتكم'),
    deadline: L('Target date (optional)', 'Délai souhaité (facultatif)', 'الأجل المطلوب (اختياري)'),
    message: L('Describe the project', 'Décrivez le projet', 'صِفوا المشروع'),
    messageHint: L(
      'Part, throughput, dimensions, material, quantity — whatever you already know.',
      'Pièce, cadence, dimensions, matière, quantité — tout ce que vous savez déjà.',
      'القطعة، الوتيرة، الأبعاد، المادة، الكمية — كل ما تعرفونه مسبقًا.',
    ),
    optional: L('optional', 'facultatif', 'اختياري'),
    send: L('Send the request', 'Envoyer la demande', 'إرسال الطلب'),
    sending: L('Sending…', 'Envoi…', 'جارٍ الإرسال…'),
    sentTitle: L('Request sent', 'Demande envoyée', 'تم إرسال الطلب'),
    sentText: L(
      'Thank you. Our design office will call you back within one working day. A copy has been sent to your inbox.',
      'Merci. Notre bureau d\'études vous rappelle sous 24 h ouvrées. Une copie vous a été envoyée par e-mail.',
      'شكرًا. سيتصل بكم مكتب الدراسات خلال يوم عمل. أُرسلت نسخة إلى بريدكم.',
    ),
    another: L('Send another request', 'Envoyer une autre demande', 'إرسال طلب آخر'),
    error: L(
      'The request could not be sent. Check your connection and try again, or call us.',
      'La demande n\'a pas pu être envoyée. Vérifiez votre connexion et réessayez, ou appelez-nous.',
      'تعذّر إرسال الطلب. تحقّقوا من الاتصال وأعيدوا المحاولة، أو اتصلوا بنا.',
    ),
    required: L('Required', 'Obligatoire', 'مطلوب'),
    invalidEmail: L('Enter a valid email address', 'Saisissez une adresse e-mail valide', 'أدخلوا بريدًا إلكترونيًا صالحًا'),
    invalidPhone: L('Enter a valid phone number', 'Saisissez un numéro valide', 'أدخلوا رقم هاتف صالحًا'),
  };

  showError(name: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || this.triedSubmit());
  }

  submit(): void {
    this.triedSubmit.set(true);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const data = {
      ...v,
      // Store the readable label in the visitor's language, not an index.
      need: this.lang.localize(NEEDS[v.need] ?? NEEDS[0]),
    };
    this.status.set('sending');
    this.api.submit('quote', data, this.lang.current()).subscribe({
      next: () => {
        this.status.set('sent');
        this.form.reset();
        this.triedSubmit.set(false);
      },
      error: () => this.status.set('error'),
    });
  }

  again(): void {
    this.status.set('idle');
  }
}
