import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { BankService } from '../../core/bank.service';
import { SoundService } from '../../core/sound.service';
import { ToastService } from '../../core/toast.service';
import { BuckMeWordmarkComponent } from '../../shared/buckme-wordmark/buckme-wordmark.component';

@Component({
  selector: 'app-card-page',
  standalone: true,
  imports: [FormsModule, CurrencyPipe, BuckMeWordmarkComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './card.page.html',
  styleUrl: './card.page.scss',
})
export class CardPage implements OnInit {
  private readonly bank = inject(BankService);
  private readonly sfx = inject(SoundService);
  protected readonly toast = inject(ToastService);

  readonly card = this.bank.card;
  readonly account = this.bank.account;
  readonly flipped = signal(false);
  readonly revealed = signal(false);
  limitInput = 5000;

  ngOnInit(): void {
    this.bank.refreshAccount().subscribe();
    this.bank.loadCard().subscribe((c) => (this.limitInput = c.spendingLimit));
  }

  flip(): void {
    this.sfx.play('card_flip');
    this.flipped.update((v) => !v);
  }

  toggleReveal(): void {
    this.sfx.play('tap');
    this.revealed.update((v) => !v);
  }

  async copyNumber(num: string): Promise<void> {
    this.sfx.play('tap');
    try {
      await navigator.clipboard.writeText(num.replace(/\s+/g, ''));
      this.toast.show('success', 'cardCopied');
    } catch {
      this.toast.show('error', 'clipboardError');
    }
  }

  rotateCvv(): void {
    this.bank.rotateCardCvv().subscribe({
      next: () => {
        this.sfx.play('card_flip');
        this.flipped.set(true);
        this.toast.show('success', 'cvvRotated');
      },
      error: (err: HttpErrorResponse) => this.toast.showError(err),
    });
  }

  toggleFreeze(frozen: boolean): void {
    this.bank.setCardFrozen(frozen).subscribe({
      next: () => {
        this.sfx.play(frozen ? 'error_limit' : 'deposit');
        this.toast.show('success', frozen ? 'cardFrozen' : 'cardActive');
      },
      error: (err: HttpErrorResponse) => this.toast.showError(err),
    });
  }

  saveLimit(): void {
    this.bank.updateCardLimit(this.limitInput).subscribe({
      next: (c) => {
        this.sfx.play('deposit');
        this.toast.show('success', 'cardLimit', { amount: c.spendingLimit });
      },
      error: (err: HttpErrorResponse) => {
        this.sfx.play('error_limit');
        this.toast.showError(err);
      },
    });
  }

  pad(n: number): string {
    return String(n).padStart(2, '0');
  }
}
