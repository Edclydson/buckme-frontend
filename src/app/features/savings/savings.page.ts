import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, computed, effect, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { BankService } from '../../core/bank.service';
import { SoundService } from '../../core/sound.service';
import { ToastService } from '../../core/toast.service';
import { UiStateService } from '../../core/ui-state.service';
import { BuckMeMascotComponent, BuckMeMascotTier } from '../../shared/buckme-mascot/buckme-mascot.component';

const STEP_AMOUNT = 100;

@Component({
  selector: 'app-savings-page',
  standalone: true,
  imports: [FormsModule, CurrencyPipe, RouterLink, BuckMeMascotComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './savings.page.html',
  styleUrl: './savings.page.scss',
})
export class SavingsPage implements OnInit, OnDestroy {
  private readonly bank = inject(BankService);
  private readonly sfx = inject(SoundService);
  private readonly toast = inject(ToastService);
  private readonly uiState = inject(UiStateService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly account = this.bank.account;
  readonly loading = signal(false);
  readonly view = signal<'overview' | 'amount' | 'settings'>('overview');
  readonly stashAmount = signal<number>(0);
  readonly storyPlaying = signal(false);
  readonly storyTier = signal<BuckMeMascotTier | null>(null);
  private storyTimer: ReturnType<typeof setInterval> | null = null;

  readonly displayedTier = computed<BuckMeMascotTier>(() => {
    return this.storyTier() ?? this.account()?.tier ?? 'STARTER';
  });

  withdrawAmount: number | null = null;

  readonly tiers = [
    { code: 'STARTER', name: 'Um Buckado Pobre', cap: '$15,000', req: 0, reqLabel: '$0' },
    { code: 'HUSTLER', name: 'No Buck do Rolê', cap: '$100,000', req: 10000, reqLabel: '$10,000' },
    { code: 'VICE_VIP', name: 'Vice VIP', cap: '$500,000', req: 50000, reqLabel: '$50,000' },
    { code: 'PREMIUM_BLACK', name: 'BuckMe Black', cap: '$2,000,000', req: 250000, reqLabel: '$250,000' },
  ];

  readonly satiricalRank = computed(() => {
    const acc = this.account();
    if (!acc) return 'Um Buckado Pobre';
    switch (acc.tier) {
      case 'PREMIUM_BLACK': return 'BuckMe Black';
      case 'VICE_VIP': return 'Vice VIP';
      case 'HUSTLER': return 'No Buck do Rolê';
      default: return 'Um Buckado Pobre';
    }
  });

  readonly mascotMood = computed<'sad' | 'happy' | 'vip'>(() => {
    const acc = this.account();
    if (!acc) return 'sad';
    if (acc.tier === 'PREMIUM_BLACK' || acc.tier === 'VICE_VIP') return 'vip';
    if (acc.savingsBalance >= 10000) return 'happy';
    return 'sad';
  });

  readonly remainingToGoal = computed(() => {
    const acc = this.account();
    if (!acc || !acc.nextTierRequiredSavings) return 0;
    return Math.max(0, acc.nextTierRequiredSavings - acc.savingsBalance);
  });

  readonly maxAmount = computed(() => Math.max(0, Math.floor(this.account()?.checkingBalance ?? 0)));
  readonly minAmount = computed(() => Math.min(STEP_AMOUNT, this.maxAmount()));

  readonly stepLabel = computed(() => {
    const cur = Math.floor(this.stashAmount() || 0);
    if (this.maxAmount() <= 0) return '$0';
    if (cur <= this.minAmount()) return 'Mínimo';
    if (cur >= this.maxAmount()) return 'Máximo';
    return '± $100';
  });

  readonly amountInputCh = computed(() => {
    const raw = String(this.stashAmount() ?? 0);
    return Math.max(2, raw.length) + 0.4;
  });

  readonly projectedChecking = computed(() => {
    const acc = this.account();
    if (!acc) return 0;
    return acc.checkingBalance - (this.stashAmount() || 0);
  });

  readonly projectedSavings = computed(() => {
    const acc = this.account();
    if (!acc) return 0;
    return acc.savingsBalance + Math.max(0, this.stashAmount() || 0);
  });

  readonly goalReached = computed(() => {
    const acc = this.account();
    if (!acc || !acc.nextTierRequiredSavings) return true;
    return this.projectedSavings() >= acc.nextTierRequiredSavings;
  });

  readonly currentGoalPct = computed(() => {
    const acc = this.account();
    if (!acc) return 0;
    if (!acc.nextTierRequiredSavings) return 100;
    return Math.min(100, (acc.savingsBalance / acc.nextTierRequiredSavings) * 100);
  });

  readonly previewAddedPct = computed(() => {
    const acc = this.account();
    if (!acc || !acc.nextTierRequiredSavings) return 0;
    const totalPct = Math.min(100, (this.projectedSavings() / acc.nextTierRequiredSavings) * 100);
    return Math.max(0, totalPct - this.currentGoalPct());
  });

  constructor() {
    effect(() => {
      const current = this.view();
      if (current === 'overview') {
        this.uiState.setSubHeader({
          title: 'Poupança família',
          actionIcon: '⚙',
          actionTitle: 'Trava do cofre e metas',
          onAction: () => this.openSettings(),
        });
      } else if (current === 'amount') {
        this.uiState.setSubHeader({
          title: 'Amount',
          onBack: () => this.openOverview(),
          actionIcon: '⚙',
          actionTitle: 'Trava do cofre e metas',
          onAction: () => this.openSettings(),
        });
      } else {
        this.uiState.setSubHeader({
          title: 'Cofre & Metas',
          onBack: () => this.openOverview(),
        });
      }
    });
  }

  ngOnInit(): void {
    if (this.route.snapshot.queryParamMap.get('step') === 'amount') {
      this.view.set('amount');
    }
    this.bank.refreshAccount().subscribe((acc) => {
      const maxVal = Math.max(0, Math.floor(acc.checkingBalance));
      this.stashAmount.set(Math.min(STEP_AMOUNT, maxVal));
    });
  }

  ngOnDestroy(): void {
    this.stopStory();
    this.uiState.setSubHeader(null);
  }

  tap(): void {
    this.sfx.play('tap');
  }

  openOverview(): void {
    this.sfx.play('tap');
    this.view.set('overview');
  }

  openAmount(): void {
    this.sfx.play('tap');
    this.stashAmount.set(this.minAmount());
    this.view.set('amount');
  }

  openSettings(): void {
    this.stopStory();
    this.sfx.play('tap');
    this.view.set('settings');
  }

  toggleStoryPreview(): void {
    if (this.storyPlaying()) {
      this.stopStory();
      this.sfx.play('tap');
      return;
    }
    const order: BuckMeMascotTier[] = ['STARTER', 'HUSTLER', 'VICE_VIP', 'PREMIUM_BLACK'];
    let idx = 0;
    this.storyPlaying.set(true);
    this.storyTier.set(order[idx]);
    this.sfx.play('step');

    this.storyTimer = setInterval(() => {
      idx++;
      if (idx >= order.length) {
        this.stopStory();
        return;
      }
      this.storyTier.set(order[idx]);
      this.sfx.play(idx === order.length - 1 ? 'tier_up' : 'step');
    }, 2200);
  }

  private stopStory(): void {
    if (this.storyTimer) {
      clearInterval(this.storyTimer);
      this.storyTimer = null;
    }
    this.storyPlaying.set(false);
    this.storyTier.set(null);
  }

  stepAmount(delta: number): void {
    const minVal = this.minAmount();
    const maxVal = this.maxAmount();
    const current = Math.floor(this.stashAmount() || 0);
    const next = Math.max(minVal, Math.min(maxVal, current + delta * STEP_AMOUNT));
    if (next === current) return;
    this.sfx.play('step');
    this.stashAmount.set(next);
  }

  onManualAmount(val: number): void {
    this.stashAmount.set(Number(val) || 0);
  }

  formatCompactGoal(val: number): string {
    if (val >= 1000) {
      return `$${Math.round(val / 1000)}K`;
    }
    return `$${val}`;
  }

  buckYourself(): void {
    const amt = this.stashAmount();
    if (!amt || amt <= 0) return;
    this.loading.set(true);
    this.bank.buckYourself(amt).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.sfx.play(res.sfxCue);
        this.uiState.showTransferSuccess('Dinheiro transferido!', res.transaction.amount, () => {
          if (res.tierUpgraded) {
            this.toast.show('tier', 'tierUp', { amount: res.account.checkingLimit }, 6000);
          } else {
            this.toast.show('success', 'savingsDeposit', { amount: res.transaction.amount });
          }
        });
        this.view.set('overview');
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        this.sfx.play('error_limit');
        this.toast.showError(err);
      },
    });
  }

  toggleLock(locked: boolean): void {
    this.sfx.play('tap');
    this.bank.updateSavingsLock(locked).subscribe({
      next: () => {
        this.toast.show('success', locked ? 'vaultLocked' : 'vaultUnlocked');
      },
      error: (err: HttpErrorResponse) => this.toast.showError(err),
    });
  }

  withdraw(): void {
    if (!this.withdrawAmount || this.withdrawAmount <= 0) return;
    this.loading.set(true);
    this.bank.withdrawSavings(this.withdrawAmount).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.sfx.play('deposit');
        this.toast.show('success', 'savingsWithdraw', { amount: res.transaction.amount });
        this.withdrawAmount = null;
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        this.sfx.play('error_limit');
        this.toast.showError(err);
      },
    });
  }
}
