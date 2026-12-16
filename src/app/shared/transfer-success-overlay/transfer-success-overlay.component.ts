import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  effect,
  inject,
  viewChild,
} from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { UiStateService } from '../../core/ui-state.service';

const DURATION_MS = 3350;

/**
 * Pixel-faithful GTA VI "BuckMe concluído" animation matching M182I6t8KwA (0:34-0:38):
 * 0.00-0.05: Empty soft mint-green stage (#C5DFD0)
 * 0.05-0.21: Green cash bundle drops straight down from top (stretched) and squashes onto floor
 * 0.14-0.45: 4 individual gold coins drop one-by-one from above and bounce into a neat stack
 * 0.08-0.46: Single green dollar bill glides in a silky pendulum-leaf arc down to the far left
 * 0.46-0.57: Brief calm settle pause
 * 0.57-0.72: Cash bundle + 3 coins get pulled sharply off the right edge
 * 0.58-0.89: Top gold coin detaches, pops up to center as the purple circle grows behind it,
 *            spins/tumbles over the circle, and falls straight down off the bottom of the stage
 * 0.58-0.86: Loose green dollar bill lifts off the floor and orbits counter-clockwise around
 *            the purple circle (3h -> 12h -> 9h -> 6h -> 4h), fluttering & fading away
 * 0.82-0.96: Crisp white checkmark draws from left dot -> short down stroke -> long up stroke
 */
@Component({
  selector: 'app-transfer-success-overlay',
  standalone: true,
  imports: [CurrencyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './transfer-success-overlay.component.html',
  styleUrl: './transfer-success-overlay.component.scss',
})
export class TransferSuccessOverlayComponent {
  readonly ui = inject(UiStateService);
  private readonly canvasRef = viewChild<ElementRef<HTMLCanvasElement>>('stageCanvas');

  constructor() {
    effect((onCleanup) => {
      const ov = this.ui.transferOverlay();
      const canvas = this.canvasRef()?.nativeElement;
      if (!ov || !canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const reduced =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      let rafId = 0;
      const startTime = performance.now();

      const drawAt = (t: number) => {
        const rect = canvas.getBoundingClientRect();
        const w = Math.max(rect.width || canvas.clientWidth || 320, 1);
        const h = Math.max(rect.height || canvas.clientHeight || 280, 1);
        const dpr = Math.min(window.devicePixelRatio || 1, 3);
        const targetW = Math.round(w * dpr);
        const targetH = Math.round(h * dpr);
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        this.paintStage(ctx, w, h, t);
      };

      if (reduced) {
        drawAt(1);
        return;
      }

      const step = (now: number) => {
        const t = Math.min((now - startTime) / DURATION_MS, 1);
        drawAt(t);
        if (t < 1) {
          rafId = requestAnimationFrame(step);
        }
      };

      rafId = requestAnimationFrame(step);
      onCleanup(() => {
        if (rafId) cancelAnimationFrame(rafId);
      });
    });
  }

  private seg(t: number, start: number, end: number): number {
    return Math.max(0, Math.min(1, (t - start) / (end - start)));
  }

  private easeIn(x: number): number {
    return x * x;
  }

  private easeOut(x: number): number {
    return 1 - (1 - x) * (1 - x);
  }

  private easeInCubic(x: number): number {
    return x * x * x;
  }

  private easeInOutCubic(x: number): number {
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  private easeInOutSine(x: number): number {
    return -(Math.cos(Math.PI * x) - 1) / 2;
  }

  private elasticOut(x: number): number {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    const p = 0.42;
    return Math.pow(2, -10 * x) * Math.sin(((x - p / 4) * (2 * Math.PI)) / p) + 1;
  }

  private lerp(a: number, b: number, t: number): number {
    return a + (b - a) * t;
  }

  private coinDropOffset(ct: number, baseY: number, dropDist: number): number {
    if (ct < 0.65) {
      const f = this.easeIn(ct / 0.65);
      return baseY - dropDist * (1 - f);
    }
    const f = (ct - 0.65) / 0.35;
    return baseY - 7.5 * Math.sin(f * Math.PI);
  }

  private paintStage(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
    const cx = w / 2;
    const cy = h / 2;
    const floorY = h - 30;

    // ------------------------------------------------------------------
    // 1. PULLED PILE (Cash bundle + shadow + 3 lower/front coins)
    // ------------------------------------------------------------------
    if (t >= 0.04 && t < 0.73) {
      let pileDx = 0;
      let pullStretchX = 1;
      let pileAlpha = 1;

      if (t >= 0.57 && t < 0.60) {
        const tug = this.seg(t, 0.57, 0.60);
        pileDx = -4.5 * Math.sin(tug * Math.PI);
      } else if (t >= 0.60) {
        const pull = this.easeInCubic(this.seg(t, 0.60, 0.72));
        pileDx = pull * (w * 0.74);
        pullStretchX = 1 + 0.14 * Math.sin(pull * Math.PI);
        pileAlpha = Math.max(0, 1 - this.seg(t, 0.67, 0.72));
      }

      ctx.save();
      ctx.translate(cx + pileDx, floorY);
      if (pullStretchX !== 1) {
        ctx.scale(pullStretchX, 1 / Math.sqrt(pullStretchX));
      }

      // 1a. Cash bundle drops vertically & squashes onto floor (0.05 -> 0.21)
      const bDrop = this.seg(t, 0.05, 0.21);
      if (bDrop > 0) {
        let yOff = 0;
        let sx = 1;
        let sy = 1;
        if (bDrop < 0.55) {
          const f = this.easeIn(bDrop / 0.55);
          yOff = -(h * 0.68) * (1 - f);
          sx = 0.78 + 0.14 * f;
          sy = 1.32 - 0.22 * f;
        } else if (bDrop < 0.76) {
          const f = (bDrop - 0.55) / 0.21;
          yOff = 2 * Math.sin(f * Math.PI);
          sx = 1 + 0.24 * Math.sin(f * Math.PI);
          sy = 1 - 0.28 * Math.sin(f * Math.PI);
        } else {
          const f = (bDrop - 0.76) / 0.24;
          yOff = -4 * Math.sin(f * Math.PI);
          sx = 1 - 0.06 * Math.sin(f * Math.PI);
          sy = 1 + 0.08 * Math.sin(f * Math.PI);
        }

        const shScale = 0.25 + 0.75 * Math.min(1, bDrop / 0.55);
        ctx.save();
        ctx.fillStyle = `rgba(26, 74, 48, ${0.14 * pileAlpha})`;
        ctx.beginPath();
        ctx.ellipse(16, 4, 29 * shScale, 4.5 * shScale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.translate(16, yOff);
        ctx.scale(sx, sy);
        this.drawCashBundle(ctx, pileAlpha);
        ctx.restore();
      }

      // 1b. Three coins that stay with the bundle and get pulled right
      const pulledCoins = [
        { start: 0.14, end: 0.28, x: -10, y: 0 },
        { start: 0.21, end: 0.35, x: -10, y: -7.5 },
        { start: 0.32, end: 0.45, x: 6, y: 2.5 },
      ];
      for (const c of pulledCoins) {
        const ct = this.seg(t, c.start, c.end);
        if (ct <= 0) continue;
        const cyOff = this.coinDropOffset(ct, c.y, h * 0.58);
        const cAlpha = Math.min(1, this.seg(t, c.start, c.start + 0.03) * pileAlpha);
        this.drawFlatCoin(ctx, c.x, cyOff, cAlpha);
      }

      ctx.restore();
    }

    // ------------------------------------------------------------------
    // 2. PURPLE CIRCLE PORTAL + WHITE CHECKMARK (0.67 -> 1.00)
    // ------------------------------------------------------------------
    if (t >= 0.67) {
      const popT = this.elasticOut(this.seg(t, 0.67, 0.79));
      const radius = Math.max(0.1, 29 * popT);

      // Soft purple glow shadow
      ctx.save();
      ctx.shadowColor = 'rgba(91, 47, 214, 0.28)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 6;
      ctx.fillStyle = '#5b2fd6';
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // White dot -> white checkmark stroke (0.82 -> 0.96)
      if (t >= 0.82) {
        const p1x = cx - 10.5;
        const p1y = cy + 1;
        const p2x = cx - 2.5;
        const p2y = cy + 8.5;
        const p3x = cx + 11.5;
        const p3y = cy - 7.5;

        if (t < 0.855) {
          const dotAlpha = this.seg(t, 0.82, 0.845);
          ctx.fillStyle = `rgba(255, 255, 255, ${dotAlpha})`;
          ctx.beginPath();
          ctx.arc(p1x, p1y, 2.2 * dotAlpha, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const ck = this.easeOut(this.seg(t, 0.855, 0.96));
          ctx.save();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 4;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.moveTo(p1x, p1y);
          if (ck <= 0.38) {
            const f = ck / 0.38;
            ctx.lineTo(this.lerp(p1x, p2x, f), this.lerp(p1y, p2y, f));
          } else {
            const f = (ck - 0.38) / 0.62;
            ctx.lineTo(p2x, p2y);
            ctx.lineTo(this.lerp(p2x, p3x, f), this.lerp(p2y, p3y, f));
          }
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    // ------------------------------------------------------------------
    // 3. HERO GOLD COIN (Top coin of stack: lifts -> spins -> falls off-screen)
    // ------------------------------------------------------------------
    if (t >= 0.28 && t < 0.90) {
      const restX = cx - 10;
      const restY = floorY - 15;
      if (t < 0.58) {
        const ct = this.seg(t, 0.28, 0.42);
        const cyOff = this.coinDropOffset(ct, 0, h * 0.58);
        const cAlpha = this.seg(t, 0.28, 0.31);
        this.drawFlatCoin(ctx, restX, restY + cyOff, cAlpha);
      } else if (t < 0.69) {
        const lift = this.easeInOutCubic(this.seg(t, 0.58, 0.69));
        const x = this.lerp(restX, cx, lift);
        const y = this.lerp(restY, cy, lift) - 18 * Math.sin(lift * Math.PI);
        const spin = lift * Math.PI * 2;
        const roundness = this.lerp(0.5, 1, this.easeOut(lift));
        this.drawSpinningCoin(ctx, x, y, spin, -0.25 * Math.sin(lift * Math.PI), roundness, 1);
      } else if (t < 0.77) {
        const hover = this.seg(t, 0.69, 0.77);
        const y = cy - 1.5 + 4 * hover;
        const spin = Math.PI * 2 + hover * Math.PI * 2.5;
        this.drawSpinningCoin(ctx, cx, y, spin, 0.22 * Math.sin(hover * Math.PI * 2), 1, 1);
      } else {
        const fall = this.seg(t, 0.77, 0.89);
        const gravity = fall * fall;
        const x = cx + 3.5 * fall;
        const y = cy + 2.5 + gravity * (h - cy + 32);
        const spin = Math.PI * 4.5 + fall * Math.PI * 4.2;
        const tiltZ = 0.25 + fall * 1.45;
        const alpha = Math.max(0, 1 - this.seg(t, 0.86, 0.895));
        this.drawSpinningCoin(ctx, x, y, spin, tiltZ, 1, alpha);
      }
    }

    // ------------------------------------------------------------------
    // 4. LOOSE GREEN DOLLAR BILL (Glides down -> sweeps up -> orbits purple circle -> vanishes)
    // ------------------------------------------------------------------
    if (t >= 0.08 && t < 0.87) {
      const restX = cx - 48;
      const restY = floorY - 1.5;
      const orbitRadius = 39;

      if (t < 0.58) {
        const leafT = this.seg(t, 0.08, 0.46);
        const yProg = 1 - Math.pow(1 - leafT, 1.75);
        const swingAmp = 20 * (1 - leafT * 0.85);
        const lx = cx + 4 - 52 * yProg + Math.sin(leafT * Math.PI * 2) * swingAmp;
        const ly = floorY - 1.5 - h * 0.64 * (1 - yProg);
        const tilt = Math.cos(leafT * Math.PI * 2) * 0.48 * (1 - leafT * 0.94);
        const paperCurve = 0.66 + 0.34 * Math.abs(Math.sin(leafT * Math.PI * 2 + 0.8));
        const settleFlat = leafT > 0.82 ? 1 - 0.32 * ((leafT - 0.82) / 0.18) : 1;
        const lAlpha = this.seg(t, 0.08, 0.13);

        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(tilt);
        ctx.scale(1, paperCurve * settleFlat);
        this.drawFlutterBill(ctx, leafT * 4, 1 - leafT * 0.85, lAlpha);
        ctx.restore();
      } else if (t < 0.69) {
        const lift = this.easeInOutSine(this.seg(t, 0.58, 0.69));
        const p1x = cx + orbitRadius + 4;
        const p1y = floorY - 24;
        const p2x = cx + orbitRadius;
        const p2y = cy;
        const inv = 1 - lift;
        const bx = inv * inv * restX + 2 * inv * lift * p1x + lift * lift * p2x;
        const by = inv * inv * restY + 2 * inv * lift * p1y + lift * lift * p2y;
        const angle = this.lerp(0, -Math.PI / 2, lift);
        const sy = this.lerp(0.66, 0.92, lift);

        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(angle);
        ctx.scale(1, sy);
        this.drawFlutterBill(ctx, 4 + lift * 2, 0.65, 1);
        ctx.restore();
      } else {
        const orb = this.seg(t, 0.69, 0.86);
        const theta = -orb * Math.PI * 1.88;
        const spiralOut = orb > 0.68 ? this.easeIn((orb - 0.68) / 0.32) : 0;
        const r = orbitRadius - 2 * Math.sin(orb * Math.PI) + spiralOut * 34;
        const bx = cx + r * Math.cos(theta);
        const by = cy + r * Math.sin(theta);
        const angle = theta - Math.PI / 2 + 0.18 * Math.sin(orb * Math.PI * 4.5);
        const twistY = 0.6 + 0.35 * Math.abs(Math.cos(orb * Math.PI * 3));
        const shrink = 1 - 0.38 * spiralOut;
        const alpha = Math.max(0, 1 - this.seg(t, 0.80, 0.86));

        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(angle);
        ctx.scale(shrink, shrink * twistY);
        this.drawFlutterBill(ctx, 6 + orb * 5, 0.85, alpha);
        ctx.restore();
      }
    }
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
  ): void {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  private drawCashBundle(ctx: CanvasRenderingContext2D, alpha: number): void {
    const layers = ['#1e964d', '#2ec268', '#46e080'];
    ctx.save();
    ctx.globalAlpha = alpha;
    for (let i = 0; i < 3; i++) {
      this.roundRect(ctx, -23, -18 - i * 6.5, 46, 18, 4.5);
      ctx.fillStyle = layers[i];
      ctx.fill();
      ctx.strokeStyle = '#146b36';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    ctx.fillStyle = '#f2f1d5';
    ctx.fillRect(-5, -31, 10, 18);
    ctx.fillStyle = '#24a858';
    ctx.beginPath();
    ctx.arc(0, -22, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawFlatCoin(ctx: CanvasRenderingContext2D, x: number, y: number, alpha: number): void {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#cf8710';
    ctx.beginPath();
    ctx.ellipse(x, y + 2.5, 11, 4.75, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffd65a';
    ctx.beginPath();
    ctx.ellipse(x, y, 11, 4.75, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#b57008';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }

  private drawSpinningCoin(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    spinAngle: number,
    tiltZ: number,
    heightScale: number,
    alpha: number,
  ): void {
    const cosA = Math.cos(spinAngle);
    const rx = Math.max(1.9, Math.min(9.5, 9.5 * Math.abs(cosA)));
    const ry = 9.5 * heightScale;
    const edgeShift = (cosA >= 0 ? -2.2 : 2.2) * (1 - Math.abs(cosA) * 0.5);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(tiltZ);

    ctx.fillStyle = '#cf8710';
    ctx.beginPath();
    ctx.ellipse(edgeShift, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffd65a';
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    if (rx > 3.5) {
      ctx.strokeStyle = 'rgba(229, 164, 28, 0.85)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * 0.62, ry * 0.62, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.strokeStyle = '#b57008';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  private drawFlutterBill(
    ctx: CanvasRenderingContext2D,
    phase: number,
    flexAmp: number,
    alpha: number,
  ): void {
    const flex = Math.sin(phase * Math.PI) * 3 * flexAmp;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(-15, -5 + flex);
    ctx.quadraticCurveTo(-5, -8 - flex, 4, -5 + flex * 0.6);
    ctx.quadraticCurveTo(11, -3, 15, -6 - flex);
    ctx.lineTo(14, 6 - flex * 0.6);
    ctx.quadraticCurveTo(5, 9 + flex, -4, 6 - flex * 0.5);
    ctx.quadraticCurveTo(-11, 4, -16, 7 + flex * 0.8);
    ctx.closePath();

    ctx.fillStyle = '#4ad981';
    ctx.fill();
    ctx.strokeStyle = '#1e8b4b';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    ctx.fillStyle = '#eef2d6';
    ctx.fillRect(-4, -5, 8, 11);
    ctx.restore();
  }
}
