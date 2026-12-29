import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { LocalizePipe } from '../../core/localize.pipe';
import { ButtonComponent } from '../../shared/ui/button/button.component';
import { IconComponent } from '../../shared/ui/icon/icon.component';

const L = (en: string, fr: string, ar: string) => ({ en, fr, ar });

/** Cut speed and rapid-traverse time, in SVG units / ms. */
const CUT_SPEED = 0.42;
const RAPID_MS = 170;
const START_DELAY_MS = 700;

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
}

let uid = 0;

/**
 * Home hero. The memorable moment of the site: a laser head cuts a mounting
 * plate out of a sheet on a honeycomb bed — inner features first, outer contour
 * last, as on a real machine — then the drawing's dimensions draw in.
 *
 * States: idle (an uncut plate — what SSR and no-JS visitors get) → cutting →
 * done. Reduced motion goes straight to done, so the finished drawing with its
 * dimensions is always reachable; nothing is ever hidden behind a JS failure
 * except the cut itself.
 */
@Component({
  selector: 'app-hero-section',
  imports: [LocalizePipe, ButtonComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hero-section.component.html',
  styleUrl: './hero-section.component.scss',
})
export class HeroSectionComponent {
  readonly content = input.required<Record<string, any>>();

  private readonly destroyRef = inject(DestroyRef);
  private readonly art = viewChild<ElementRef<SVGSVGElement>>('art');
  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('sparks');
  private readonly hudX = viewChild<ElementRef<HTMLElement>>('hudX');
  private readonly hudY = viewChild<ElementRef<HTMLElement>>('hudY');

  /** idle → cutting → done. Drives the HUD label and the dimension reveal. */
  readonly phase = signal<'idle' | 'cutting' | 'done'>('idle');

  readonly id = `hero${uid++}`;

  readonly t = {
    cutting: L('Cutting', 'Découpe en cours', 'جارٍ القصّ'),
    done: L('Part finished', 'Pièce terminée', 'اكتملت القطعة'),
    idle: L('Ready', 'Prêt', 'جاهز'),
    replay: L('Cut again', 'Relancer la découpe', 'أعِد القصّ'),
    units: L('Dimensions in mm', 'Cotes en mm', 'الأبعاد بالمليمتر'),
    figure: L(
      'Animated drawing: a laser cuts a mounting plate with four bolt holes, a slot and a central bore.',
      'Dessin animé : un laser découpe une platine avec quatre trous de fixation, une lumière et un alésage central.',
      'رسم متحرّك: ليزر يقصّ صفيحة تثبيت بأربعة ثقوب وفتحة طولية وثقب مركزي.',
    ),
  };

  private raf = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private sparks: Spark[] = [];

  constructor() {
    afterNextRender(() => {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce) {
        this.phase.set('done');
        return;
      }
      this.timer = setTimeout(() => this.run(), START_DELAY_MS);
    });
    this.destroyRef.onDestroy(() => this.stop());
  }

  replay(): void {
    if (this.phase() === 'cutting') return;
    this.run();
  }

  /** Also runs on the server (onDestroy fires after every SSR render), where
   *  requestAnimationFrame does not exist — hence the guard on `raf`. */
  private stop(): void {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    clearTimeout(this.timer);
  }

  /** Cut every `.kerf` path in DOM order, rapids between them, then reveal. */
  private run(): void {
    const svg = this.art()?.nativeElement;
    if (!svg) return;
    this.stop();

    const paths = Array.from(svg.querySelectorAll<SVGPathElement>('.kerf'));
    const lengths = paths.map((p) => p.getTotalLength());
    paths.forEach((p, i) => {
      p.style.strokeDasharray = `${lengths[i]}`;
      p.style.strokeDashoffset = `${lengths[i]}`;
    });
    this.phase.set('cutting');

    const head = svg.querySelector<SVGGElement>('.head');
    const canvas = this.canvas()?.nativeElement;
    const ctx = canvas?.getContext('2d') ?? null;
    const box = svg.viewBox.baseVal;

    // Timeline: for each feature, a rapid from the previous end, then the cut.
    type Step = { kind: 'rapid' | 'cut'; i: number; dur: number; from?: DOMPoint };
    const steps: Step[] = [];
    let prev: DOMPoint = new DOMPoint(box.width - 40, 40);
    paths.forEach((p, i) => {
      steps.push({ kind: 'rapid', i, dur: RAPID_MS, from: prev });
      steps.push({ kind: 'cut', i, dur: lengths[i] / CUT_SPEED });
      prev = p.getPointAtLength(lengths[i]) as DOMPoint;
    });

    let stepIndex = 0;
    let stepStart = performance.now();
    let last = stepStart;

    const place = (x: number, y: number, hot: boolean) => {
      head?.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
      head?.classList.toggle('is-hot', hot);
      const hx = this.hudX()?.nativeElement;
      const hy = this.hudY()?.nativeElement;
      if (hx) hx.textContent = (x - 140).toFixed(1).padStart(6, '0');
      if (hy) hy.textContent = (360 - y).toFixed(1).padStart(6, '0');
    };

    const frame = (now: number) => {
      const dt = Math.min(48, now - last);
      last = now;
      let hot = false;
      let hx = 0;
      let hy = 0;

      if (stepIndex < steps.length) {
        const step = steps[stepIndex];
        const k = Math.min(1, (now - stepStart) / step.dur);
        const path = paths[step.i];
        if (step.kind === 'rapid') {
          const to = path.getPointAtLength(0);
          const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          hx = step.from!.x + (to.x - step.from!.x) * e;
          hy = step.from!.y + (to.y - step.from!.y) * e;
        } else {
          const at = lengths[step.i] * k;
          const pt = path.getPointAtLength(at);
          path.style.strokeDashoffset = `${lengths[step.i] - at}`;
          hx = pt.x;
          hy = pt.y;
          hot = true;
        }
        place(hx, hy, hot);
        if (k >= 1) {
          stepIndex++;
          stepStart = now;
        }
      } else if (this.phase() === 'cutting') {
        // Park the head and hand over to the CSS reveal of part + dimensions.
        place(box.width - 40, 40, false);
        this.phase.set('done');
      }

      if (ctx && canvas) this.drawSparks(ctx, canvas, svg, hot ? { x: hx, y: hy } : null, dt);

      if (stepIndex < steps.length || this.sparks.length) {
        this.raf = requestAnimationFrame(frame);
      }
    };
    this.raf = requestAnimationFrame(frame);
  }

  /** Spark streaks at the cutting point, in canvas pixels mapped from SVG units. */
  private drawSparks(
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    svg: SVGSVGElement,
    at: { x: number; y: number } | null,
    dt: number,
  ): void {
    const rect = svg.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(rect.width * dpr)) {
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
    }
    const box = svg.viewBox.baseVal;
    // preserveAspectRatio="xMidYMid meet": uniform scale + centring offsets.
    const s = Math.min(rect.width / box.width, rect.height / box.height) * dpr;
    const ox = (rect.width * dpr - box.width * s) / 2;
    const oy = (rect.height * dpr - box.height * s) / 2;

    if (at) {
      for (let n = 0; n < 4; n++) {
        const a = Math.PI / 2 + (Math.random() - 0.5) * 2.2;
        const v = 0.12 + Math.random() * 0.28;
        this.sparks.push({ x: at.x, y: at.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: 220 + Math.random() * 320 });
      }
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    this.sparks = this.sparks.filter((p) => (p.life += dt) < p.max);
    for (const p of this.sparks) {
      p.vy += 0.0009 * dt; // gravity
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const k = 1 - p.life / p.max;
      ctx.strokeStyle = k > 0.6 ? `rgba(255,244,220,${k})` : `rgba(255,138,61,${k})`;
      ctx.lineWidth = 1.4 * dpr;
      ctx.beginPath();
      ctx.moveTo(ox + p.x * s, oy + p.y * s);
      ctx.lineTo(ox + (p.x - p.vx * 18) * s, oy + (p.y - p.vy * 18) * s);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
  }
}
