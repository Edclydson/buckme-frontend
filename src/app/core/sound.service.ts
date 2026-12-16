import { Injectable } from '@angular/core';
import { SfxCue } from './models';

/**
 * BuckMe SFX Engine — Tuned directly to GTA VI BuckMe audio cues:
 * - tap: glassy 1650Hz transient + soft liquid 1000Hz -> 825Hz marimba bloop
 * - step: crisp 3475Hz micro-tick when stepping amounts
 * - deposit / transfer / buck_yourself: metallic coin bell (825 -> 1325 -> 2000 -> 2350Hz)
 *   followed by the warm BuckMe rising bell arpeggio (660 -> 880 -> 1100 -> 1320 -> 1760 -> 1568Hz)
 * Still supports dropping custom .mp3 overrides into public/sfx/<cue>.mp3.
 */
@Injectable({ providedIn: 'root' })
export class SoundService {
  private ctx: AudioContext | null = null;
  private readonly bundledFiles = new Set<SfxCue>(['tap', 'step', 'deposit', 'transfer', 'buck_yourself']);
  private readonly customMissing = new Set<SfxCue>();

  play(cue: SfxCue): void {
    if (this.bundledFiles.has(cue) && !this.customMissing.has(cue)) {
      const audio = new Audio(`/sfx/${cue}.mp3?v=4`);
      audio.volume = 0.85;
      audio.play().catch(() => {
        this.customMissing.add(cue);
        this.synthesize(cue);
      });
      return;
    }

    this.synthesize(cue);
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') {
      return null;
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      return null;
    }
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
  }

  private synthesize(cue: SfxCue): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    switch (cue) {
      case 'tap':
        // Authentic GTA VI BuckMe UI tap: 1650Hz glass tick -> soft 1000Hz -> 825Hz liquid pop
        this.playBell(ctx, 1650, 0.045, 0.075, now);
        this.playTone(ctx, 1010, 825, 0.13, 'sine', 0.11, now + 0.032);
        this.playTone(ctx, 2020, 1650, 0.07, 'sine', 0.03, now + 0.032);
        break;

      case 'step':
        // Authentic 3475Hz crisp micro-tick for amount steppers
        this.playTone(ctx, 3475, 2900, 0.028, 'sine', 0.06, now);
        break;

      case 'open':
        // Warm BuckMe app welcome chime
        this.playBell(ctx, 825, 0.14, 0.11, now);
        this.playBell(ctx, 1100, 0.16, 0.11, now + 0.07);
        this.playBell(ctx, 1650, 0.28, 0.12, now + 0.14);
        break;

      case 'thud':
        // Playful cartoon mascot landing thump + soft rubbery rebound
        this.playTone(ctx, 175, 58, 0.11, 'sine', 0.16, now);
        this.playTone(ctx, 260, 120, 0.06, 'triangle', 0.06, now);
        this.playTone(ctx, 140, 210, 0.08, 'sine', 0.07, now + 0.1);
        break;

      case 'transfer':
        // Crisp glass swoosh + GTA VI coin-bell climb (825 -> 1325 -> 2000 -> 2350Hz)
        this.playNoiseSwoosh(ctx, now, 0.11, 1200, 3600, 0.045);
        this.playBell(ctx, 825, 0.12, 0.11, now + 0.03);
        this.playBell(ctx, 1325, 0.14, 0.12, now + 0.08);
        this.playBell(ctx, 2000, 0.16, 0.13, now + 0.13);
        this.playBell(ctx, 2350, 0.34, 0.15, now + 0.18);
        break;

      case 'deposit':
        // Authentic GTA VI BuckMe deposit: coin bell + shimmering confirmation
        this.playBell(ctx, 825, 0.09, 0.11, now);
        this.playBell(ctx, 1325, 0.11, 0.12, now + 0.045);
        this.playBell(ctx, 2000, 0.14, 0.13, now + 0.09);
        this.playBell(ctx, 2350, 0.32, 0.16, now + 0.135);
        break;

      case 'buck_yourself':
        // Full authentic GTA VI BuckMe sequence from gameplay:
        // Part 1: Coin/Bell climb (825 -> 1325 -> 2000 -> 2350Hz)
        this.playBell(ctx, 825, 0.09, 0.11, now);
        this.playBell(ctx, 1325, 0.10, 0.12, now + 0.045);
        this.playBell(ctx, 2000, 0.12, 0.13, now + 0.09);
        this.playBell(ctx, 2350, 0.28, 0.16, now + 0.135);
        // Part 2: Rising BuckMe fintech chime (660 -> 880 -> 1100 -> 1320 -> 1760 -> 1568Hz)
        this.playBell(ctx, 660, 0.14, 0.10, now + 0.36);
        this.playBell(ctx, 880, 0.14, 0.10, now + 0.43);
        this.playBell(ctx, 1100, 0.15, 0.11, now + 0.50);
        this.playBell(ctx, 1320, 0.18, 0.12, now + 0.57);
        this.playBell(ctx, 1760, 0.26, 0.13, now + 0.64);
        this.playBell(ctx, 1568, 0.38, 0.12, now + 0.74);
        break;

      case 'tier_up':
        // Upgraded fanfare built on the BuckMe bell harmonic
        [660, 880, 1100, 1320, 1760, 2200, 2640].forEach((freq, i) => {
          this.playBell(ctx, freq, 0.36, 0.13, now + i * 0.07);
        });
        break;

      case 'card_flip':
        this.playNoiseSwoosh(ctx, now, 0.10, 2000, 600, 0.055);
        this.playBell(ctx, 1100, 0.09, 0.08, now + 0.02);
        break;

      case 'error_limit':
        // Soft muted double-bump warning (smartphone error)
        this.playTone(ctx, 280, 220, 0.11, 'triangle', 0.13, now);
        this.playTone(ctx, 220, 165, 0.18, 'triangle', 0.14, now + 0.13);
        break;
    }
  }

  /**
   * Glassy fintech bell voice (fundamental sine + soft 2x & 3x harmonic shimmer)
   */
  private playBell(
    ctx: AudioContext,
    freq: number,
    duration: number,
    volume: number,
    startTime: number
  ): void {
    this.playTone(ctx, freq, freq, duration, 'sine', volume, startTime);
    this.playTone(ctx, freq * 2, freq * 2, duration * 0.55, 'sine', volume * 0.28, startTime);
    this.playTone(ctx, freq * 3, freq * 3, duration * 0.28, 'sine', volume * 0.1, startTime);
  }

  private playTone(
    ctx: AudioContext,
    startFreq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    startTime: number
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, startTime);
    if (startFreq !== endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(endFreq, 20), startTime + duration);
    }

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private playNoiseSwoosh(
    ctx: AudioContext,
    startTime: number,
    duration: number,
    startFreq: number,
    endFreq: number,
    volume: number
  ): void {
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(startFreq, startTime);
    filter.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(startTime);
    noise.stop(startTime + duration + 0.02);
  }
}
