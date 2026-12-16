import { Injectable, signal } from '@angular/core';

export interface TransferCelebration {
  id: number;
  title: string;
  subtitle: string;
  amount?: number;
}

export interface SubHeaderOverride {
  title: string;
  onBack?: () => void;
  actionIcon?: string;
  actionTitle?: string;
  onAction?: () => void;
}

const PREMIUM_KEY = 'buckme_premium_tier';

@Injectable({ providedIn: 'root' })
export class UiStateService {
  private celebrationSeq = 0;
  private hideTimer: ReturnType<typeof setTimeout> | null = null;

  readonly splashVisible = signal(true);
  readonly transferOverlay = signal<TransferCelebration | null>(null);
  readonly subHeader = signal<SubHeaderOverride | null>(null);
  readonly premiumTheme = signal<boolean>(this.readStoredPremium());

  constructor() {
    this.syncFavicon(this.premiumTheme());
  }

  setPremiumTheme(premium: boolean): void {
    this.premiumTheme.set(premium);
    try {
      localStorage.setItem(PREMIUM_KEY, premium ? '1' : '0');
    } catch {
      // Ignore storage errors in restricted environments.
    }
    this.syncFavicon(premium);
  }

  private readStoredPremium(): boolean {
    try {
      return localStorage.getItem(PREMIUM_KEY) === '1';
    } catch {
      return false;
    }
  }

  private syncFavicon(premium: boolean): void {
    if (typeof document === 'undefined') return;
    const icon = document.querySelector<HTMLLinkElement>('link[rel*="icon"]');
    if (icon) {
      icon.href = premium ? '/icons/buckme-icon-premium.svg' : '/icons/buckme-icon.svg';
    }
  }

  setSubHeader(override: SubHeaderOverride | null): void {
    this.subHeader.set(override);
  }

  /**
   * Plays the authentic GTA VI "BuckMe concluído" flying cash -> purple checkmark overlay,
   * then invokes optional onDone callback right as it finishes.
   */
  showTransferSuccess(subtitle = 'Dinheiro transferido!', amount?: number, onDone?: () => void): void {
    if (this.hideTimer) {
      clearTimeout(this.hideTimer);
    }
    this.transferOverlay.set({
      id: ++this.celebrationSeq,
      title: 'BuckMe concluído',
      subtitle,
      amount,
    });
    this.hideTimer = setTimeout(() => {
      this.transferOverlay.set(null);
      onDone?.();
    }, 3400);
  }

  dismissTransferOverlay(): void {
    if (this.hideTimer) {
      clearTimeout(this.hideTimer);
      this.hideTimer = null;
    }
    this.transferOverlay.set(null);
  }
}
