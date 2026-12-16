import { ChangeDetectionStrategy, Component, ElementRef, OnDestroy, computed, effect, inject, input, signal, viewChild } from '@angular/core';
import { SoundService } from '../../core/sound.service';
import { UiStateService } from '../../core/ui-state.service';

export type BuckMeMascotTier = 'STARTER' | 'HUSTLER' | 'VICE_VIP' | 'PREMIUM_BLACK';

interface MascotConfig {
  src: string;
  impactSrc?: string;
  alt: string;
  bg: string;
  cutout: boolean;
}

const MASCOT_ASSETS: Record<BuckMeMascotTier, MascotConfig> = {
  STARTER: {
    src: '/mascots/starter_cutout.png',
    impactSrc: '/mascots/starter_wince_cutout.png',
    alt: 'Mascote BuckMe — Um Buckado Pobre',
    bg: '#c4beb7',
    cutout: true,
  },
  HUSTLER: {
    src: '/mascots/hustler.jpg',
    alt: 'Mascote BuckMe — No Buck do Rolê com pilha de moedas douradas',
    bg: '#eae4f2',
    cutout: true,
  },
  VICE_VIP: {
    src: '/mascots/vice_vip.jpg',
    alt: 'Família BuckMe VIP com óculos escuros e moedas',
    bg: '#e7decf',
    cutout: false,
  },
  PREMIUM_BLACK: {
    src: '/mascots/premium_black.jpg',
    alt: 'Família BuckMe Black — Realeza milionária',
    bg: '#ece4cd',
    cutout: false,
  },
};

@Component({
  selector: 'app-buckme-mascot',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './buckme-mascot.component.html',
  styleUrl: './buckme-mascot.component.scss',
})
export class BuckMeMascotComponent implements OnDestroy {
  private readonly sfx = inject(SoundService);
  private readonly uiState = inject(UiStateService);

  readonly tier = input<BuckMeMascotTier>('STARTER');
  readonly height = input<number>(156);
  readonly interactive = input<boolean>(true);
  private readonly hustlerCanvasRef = viewChild<ElementRef<HTMLCanvasElement>>('hustlerCanvas');

  readonly dropping = signal(false);
  readonly impacted = signal(false);
  readonly boing = signal(false);

  readonly asset = computed(() => MASCOT_ASSETS[this.tier()] ?? MASCOT_ASSETS.STARTER);

  readonly burstGlyph = computed(() => {
    switch (this.tier()) {
      case 'STARTER': return '💧';
      case 'HUSTLER': return '✦';
      case 'VICE_VIP': return '$';
      case 'PREMIUM_BLACK': return '✦';
    }
  });

  private timers: ReturnType<typeof setTimeout>[] = [];

  constructor() {
    effect(() => {
      const splashOpen = this.uiState.splashVisible();
      const overlayOpen = !!this.uiState.transferOverlay();
      this.tier();
      if (!splashOpen && !overlayOpen) {
        this.triggerDrop();
      }
    });

    effect((onCleanup) => {
      const isHustler = this.tier() === 'HUSTLER';
      const canvas = this.hustlerCanvasRef()?.nativeElement;
      if (!isHustler || !canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const reduced =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      let rafId = 0;
      const startTime = performance.now();

      const render = (p: number) => {
        const rect = canvas.getBoundingClientRect();
        const w = Math.max(rect.width || canvas.clientWidth || 320, 1);
        const h = Math.max(rect.height || canvas.clientHeight || 152, 1);
        const dpr = Math.min(window.devicePixelRatio || 1, 3);
        const tw = Math.round(w * dpr);
        const th = Math.round(h * dpr);
        if (canvas.width !== tw || canvas.height !== th) {
          canvas.width = tw;
          canvas.height = th;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        this.paintHustler(ctx, w, h, p);
      };

      if (reduced) {
        render(0);
        return;
      }

      const tick = (now: number) => {
        const p = ((now - startTime) % 5200) / 5200;
        render(p);
        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);
      onCleanup(() => {
        if (rafId) cancelAnimationFrame(rafId);
      });
    });
  }

  private seg(v: number, start: number, end: number): number {
    return Math.max(0, Math.min(1, (v - start) / (end - start)));
  }

  private smooth(x: number): number {
    return x * x * (3 - 2 * x);
  }

  private paintHustler(ctx: CanvasRenderingContext2D, w: number, h: number, p: number): void {
    const cx = w / 2;
    const cy = h / 2;
    const scale = Math.max(0.75, Math.min(1.35, h / 152));

    let eyeOpen = 1;
    if (p >= 0.22 && p <= 0.28) {
      eyeOpen = 1 - 0.94 * Math.sin(this.seg(p, 0.22, 0.28) * Math.PI);
    } else if (p >= 0.78 && p <= 0.84) {
      eyeOpen = 1 - 0.94 * Math.sin(this.seg(p, 0.78, 0.84) * Math.PI);
    }

    let gaze = 0;
    if (p >= 0.28 && p < 0.36) {
      gaze = this.smooth(this.seg(p, 0.28, 0.36));
    } else if (p >= 0.36 && p <= 0.76) {
      gaze = 1;
    } else if (p > 0.76 && p <= 0.84) {
      gaze = 1 - this.smooth(this.seg(p, 0.76, 0.84));
    }

    const bobY = -2.2 * Math.abs(Math.sin(p * Math.PI * 4));
    const leanAngle = 0.11 + gaze * 0.045;

    ctx.save();
    ctx.translate(cx, cy + 4 * scale);
    ctx.scale(scale, scale);

    // Ground shadows
    ctx.fillStyle = 'rgba(82, 64, 107, 0.20)';
    ctx.beginPath();
    ctx.ellipse(-2, 54, 42, 5.8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(82, 64, 107, 0.17)';
    ctx.beginPath();
    ctx.ellipse(36, 56, 22, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Happy purple 3D 'b' mascot
    ctx.save();
    ctx.translate(-10, bobY);
    ctx.rotate(leanAngle);

    ctx.fillStyle = '#5e22d4';
    for (let dx = -10.5; dx <= -1; dx += 1.5) {
      this.traceBPath(ctx, dx, 0.5);
      ctx.fill();
    }

    const grad = ctx.createLinearGradient(-34, -52, 48, 56);
    grad.addColorStop(0, '#cd9ef5');
    grad.addColorStop(0.55, '#be8ce9');
    grad.addColorStop(1, '#b27ce2');
    ctx.fillStyle = grad;
    this.traceBPath(ctx, 0, 0);
    ctx.fill();

    const gazeDx = gaze * 3.8;
    const gazeDy = gaze * 2.5;
    this.drawHappyEye(ctx, -4.5, 11, eyeOpen, gazeDx, gazeDy);
    this.drawHappyEye(ctx, 19.5, 11, eyeOpen, gazeDx, gazeDy);

    ctx.strokeStyle = '#592b96';
    ctx.lineWidth = 3.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6.5, 23.5);
    ctx.quadraticCurveTo(7.5, 35.5 + gaze * 2.4, 21.5, 23.5);
    ctx.stroke();

    ctx.restore();

    // Gleaming gold coin stack + loose front coin
    this.drawCoinStack(ctx, p, gaze);

    // Happiness stars popping & floating upward while admiring coins
    if (p >= 0.34 && p <= 0.84) {
      const stars = [
        { start: 0.36, end: 0.66, x: -46, y: -16, r: 6.2, c: '#ffd84d' },
        { start: 0.42, end: 0.72, x: -24, y: -50, r: 5.0, c: '#ffffff' },
        { start: 0.46, end: 0.76, x: 16, y: -44, r: 6.8, c: '#ffd84d' },
        { start: 0.52, end: 0.80, x: 44, y: -22, r: 5.4, c: '#a96cf7' },
        { start: 0.56, end: 0.83, x: -38, y: 10, r: 4.5, c: '#ffe57f' },
      ];
      for (const s of stars) {
        const st = this.seg(p, s.start, s.end);
        if (st <= 0 || st >= 1) continue;
        const alpha = st < 0.25 ? st / 0.25 : st > 0.72 ? (1 - st) / 0.28 : 1;
        const pop = st < 0.25 ? 1 - Math.pow(1 - st / 0.25, 2) * 0.6 : 1 - 0.25 * st;
        const sy = s.y - 18 * (1 - (1 - st) * (1 - st));
        this.drawFourPointStar(ctx, s.x, sy, s.r * pop, s.c, Math.max(0, Math.min(1, alpha)), st * 0.85);
      }
    }

    ctx.restore();
  }

  private traceBPath(ctx: CanvasRenderingContext2D, dx: number, dy: number): void {
    const stemLeft = -32;
    const stemRight = -10;
    const stemTopY = -38;
    const stemR = 11;
    const bowlCx = 6;
    const bowlCy = 15;
    const bowlR = 38;
    const startAngle = Math.atan2(-34.47, -16);

    ctx.beginPath();
    ctx.moveTo(stemLeft + dx, bowlCy + dy);
    ctx.lineTo(stemLeft + dx, stemTopY + dy);
    ctx.arc(stemLeft + stemR + dx, stemTopY + dy, stemR, Math.PI, 0, false);
    ctx.lineTo(stemRight + dx, -19.47 + dy);
    ctx.arc(bowlCx + dx, bowlCy + dy, bowlR, startAngle, Math.PI, false);
    ctx.closePath();
  }

  private drawHappyEye(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    eyeOpen: number,
    gazeDx: number,
    gazeDy: number,
  ): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, Math.max(0.06, eyeOpen));

    const w = 17.5;
    const h = 18;
    const hw = w / 2;
    const hh = h / 2;
    ctx.beginPath();
    ctx.moveTo(-hw + 9, -hh);
    ctx.lineTo(hw - 9, -hh);
    ctx.quadraticCurveTo(hw, -hh, hw, -hh + 9);
    ctx.lineTo(hw, hh - 4.5);
    ctx.quadraticCurveTo(hw, hh, hw - 4.5, hh);
    ctx.lineTo(-hw + 4.5, hh);
    ctx.quadraticCurveTo(-hw, hh, -hw, hh - 4.5);
    ctx.lineTo(-hw, -hh + 9);
    ctx.quadraticCurveTo(-hw, -hh, -hw + 9, -hh);
    ctx.closePath();

    ctx.fillStyle = '#ffffff';
    ctx.fill();

    if (eyeOpen > 0.25) {
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#42276d';
      ctx.beginPath();
      ctx.arc(gazeDx, gazeDy, 4.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(gazeDx - 1.5, gazeDy - 1.5, 1.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  private drawCoinStack(ctx: CanvasRenderingContext2D, p: number, gaze: number): void {
    const stackX = 39;
    const baseY = 50;
    const offsets = [0, 0.4, -0.5, 0.3, 0.9, 1.8, 3.0];

    for (let i = 0; i < offsets.length; i++) {
      this.drawGoldCoin(ctx, stackX + offsets[i], baseY - i * 4.5, i === offsets.length - 1);
    }
    this.drawGoldCoin(ctx, 19.5, 53.5, true);

    const shimmerActive = p >= 0.32 && p <= 0.80;
    const gleamCycles = shimmerActive ? ((p - 0.32) / 0.24) % 1 : -1;
    if (gleamCycles >= 0 && gleamCycles <= 0.85) {
      const gt = gleamCycles / 0.85;
      const sweepX = stackX - 18 + gt * 42;
      const sweepY = baseY - 26 + gt * 26;
      ctx.save();
      ctx.beginPath();
      ctx.rect(stackX - 14, baseY - 32, 32, 38);
      ctx.ellipse(19.5, 53.5, 11, 5, 0, 0, Math.PI * 2);
      ctx.clip();

      const alpha = Math.min(0.85, Math.max(0, 0.65 * Math.sin(gt * Math.PI) * (0.6 + 0.4 * gaze)));
      ctx.fillStyle = `rgba(255, 253, 224, ${alpha})`;
      ctx.beginPath();
      ctx.moveTo(sweepX - 6, sweepY - 28);
      ctx.lineTo(sweepX + 4, sweepY - 28);
      ctx.lineTo(sweepX - 12, sweepY + 28);
      ctx.lineTo(sweepX - 22, sweepY + 28);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    if (shimmerActive) {
      const t1 = Math.max(0, Math.sin(this.seg(p, 0.36, 0.56) * Math.PI));
      const t2 = Math.max(0, Math.sin(this.seg(p, 0.54, 0.76) * Math.PI));
      if (t1 > 0.02) {
        this.drawFourPointStar(ctx, stackX + 10, baseY - 31, 6.5 * t1, '#ffffff', t1, t1 * 0.5);
      }
      if (t2 > 0.02) {
        this.drawFourPointStar(ctx, 14.5, 50.5, 5.2 * t2, '#fff8c9', t2, -t2 * 0.5);
      }
    }
  }

  private drawGoldCoin(ctx: CanvasRenderingContext2D, x: number, y: number, isTop: boolean): void {
    ctx.fillStyle = '#cc7c0d';
    ctx.beginPath();
    ctx.ellipse(x, y + 2.6, 11.5, 4.6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isTop ? '#ffd85a' : '#f4be32';
    ctx.beginPath();
    ctx.ellipse(x, y, 11.5, 4.6, 0, 0, Math.PI * 2);
    ctx.fill();

    if (isTop) {
      ctx.strokeStyle = '#e09618';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(x, y, 8, 2.75, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.strokeStyle = '#a86307';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(x, y, 11.5, 4.6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  private drawFourPointStar(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    radius: number,
    color: string,
    alpha: number,
    rotation: number,
  ): void {
    if (radius <= 0.3 || alpha <= 0.01) return;
    const inner = radius * 0.28;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? radius : inner;
      const a = (i * Math.PI) / 4;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ngOnDestroy(): void {
    this.clearTimers();
  }

  private clearTimers(): void {
    this.timers.forEach((t) => clearTimeout(t));
    this.timers = [];
  }

  private triggerDrop(): void {
    this.clearTimers();
    this.dropping.set(false);
    this.impacted.set(false);

    this.timers.push(setTimeout(() => this.dropping.set(true), 16));
    // Impact hits right at 44% of 780ms (~345ms) — hold the wince expression while squashed & rebounding!
    this.timers.push(
      setTimeout(() => {
        this.impacted.set(true);
        this.sfx.play('thud');
      }, 330)
    );
    this.timers.push(setTimeout(() => this.impacted.set(false), 960));
    this.timers.push(setTimeout(() => this.dropping.set(false), 820));
  }

  onPoke(): void {
    if (!this.interactive()) return;
    this.sfx.play('tap');
    this.boing.set(false);
    this.impacted.set(false);
    this.timers.push(setTimeout(() => this.boing.set(true), 10));
    this.timers.push(
      setTimeout(() => {
        this.impacted.set(true);
        this.sfx.play('thud');
      }, 355)
    );
    this.timers.push(setTimeout(() => this.impacted.set(false), 760));
    this.timers.push(setTimeout(() => this.boing.set(false), 540));
  }
}
