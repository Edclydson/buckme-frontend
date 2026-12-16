import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { timer } from 'rxjs';
import { BankService } from '../../core/bank.service';
import { SoundService } from '../../core/sound.service';
import { ToastService } from '../../core/toast.service';
import { BuckMeLogoComponent } from '../../shared/buckme-logo/buckme-logo.component';
import { BuckMeWordmarkComponent } from '../../shared/buckme-wordmark/buckme-wordmark.component';

const SUCCESS_DURATION_MS = 3350;
const atmAmountFormatter = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });

@Component({
  selector: 'app-atm-page',
  standalone: true,
  imports: [FormsModule, RouterLink, BuckMeLogoComponent, BuckMeWordmarkComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './atm.page.html',
  styleUrl: './atm.page.scss',
})
export class AtmPage implements OnInit {
  private readonly bank = inject(BankService);
  private readonly sfx = inject(SoundService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly toast = inject(ToastService);

  readonly account = this.bank.account;
  readonly tab = signal<'deposit' | 'withdraw'>('deposit');
  readonly menuOpen = signal(true);
  readonly accountUnavailable = signal(false);
  readonly loading = signal(false);
  readonly successVisible = signal(false);
  readonly menuBalance = computed(() => {
    const account = this.account();
    return account ? this.formatAmount(account.checkingBalance) : '—';
  });
  readonly depositMax = computed(() => {
    const account = this.account();
    if (!account) return 0;
    const roomInCents = Math.round(account.checkingLimit * 100) - Math.round(account.checkingBalance * 100);
    return Math.max(0, Math.min(Math.round(account.pocketCash * 100), roomInCents)) / 100;
  });

  amount: number | null = null;

  ngOnInit(): void {
    this.refreshAccount();
  }

  refreshAccount(): void {
    this.accountUnavailable.set(false);
    this.bank.refreshAccount().subscribe({
      error: () => this.accountUnavailable.set(true),
    });
  }

  setTab(t: 'deposit' | 'withdraw'): void {
    this.sfx.play('tap');
    this.tab.set(t);
    this.amount = t === 'deposit' ? this.depositMax() : null;
    this.menuOpen.set(false);
  }

  openMenu(): void {
    this.tap();
    this.amount = null;
    this.menuOpen.set(true);
  }

  tap(): void {
    this.sfx.play('tap');
  }

  setAmount(v: number): void {
    this.sfx.play('tap');
    this.amount = (this.amount || 0) + v;
  }

  formatAmount(amount: number): string {
    return '$' + atmAmountFormatter.format(amount);
  }

  stepDeposit(delta: number): void {
    this.tap();
    const current = this.amount ?? 0;
    this.amount = Math.min(this.depositMax(), Math.max(0.01, Math.round((current + delta) * 100) / 100));
  }

  get canDeposit(): boolean {
    return this.amount !== null && Number.isFinite(this.amount) && this.amount >= 0.01 &&
      this.amount <= this.depositMax() && Number(this.amount.toFixed(2)) === this.amount;
  }

  setMax(): void {
    this.sfx.play('tap');
    const acc = this.account();
    if (!acc) return;
    if (this.tab() === 'deposit') {
      this.amount = this.depositMax();
    } else {
      const room = Math.max(0, acc.pocketCashLimit - acc.pocketCash);
      this.amount = Math.min(acc.checkingBalance, room);
    }
  }

  executeAtm(): void {
    const isDeposit = this.tab() === 'deposit';
    if (this.loading() || !this.amount || this.amount <= 0 || (isDeposit && !this.canDeposit)) return;
    this.loading.set(true);
    const req$ = isDeposit ? this.bank.atmDeposit(this.amount) : this.bank.atmWithdraw(this.amount);
    req$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.loading.set(false);
        this.amount = null;
        this.menuOpen.set(true);
        this.successVisible.set(true);
        this.sfx.play('transfer');
        timer(SUCCESS_DURATION_MS)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe(() => this.successVisible.set(false));
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        this.sfx.play('error_limit');
        this.toast.showError(err);
      },
    });
  }

  claimPayout(val: number): void {
    this.bank.claimStreetPayout(val).subscribe({
      next: () => {
        this.sfx.play('deposit');
        this.toast.show('success', 'streetPayout', { amount: this.formatAmount(val) });
      },
      error: (err: HttpErrorResponse) => {
        this.sfx.play('error_limit');
        this.toast.showError(err);
      },
    });
  }
}
