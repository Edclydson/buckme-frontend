import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { BankService } from '../../core/bank.service';
import { SoundService } from '../../core/sound.service';
import { ToastService } from '../../core/toast.service';
import { UiStateService } from '../../core/ui-state.service';
import { RecipientLookup, TransactionItem } from '../../core/models';

@Component({
  selector: 'app-transfer-page',
  standalone: true,
  imports: [FormsModule, CurrencyPipe, DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './transfer.page.html',
  styleUrl: './transfer.page.scss',
})
export class TransferPage implements OnInit {
  private readonly bank = inject(BankService);
  private readonly sfx = inject(SoundService);
  private readonly uiState = inject(UiStateService);
  protected readonly toast = inject(ToastService);

  readonly account = this.bank.account;
  readonly foundRecipient = signal<RecipientLookup | null>(null);
  readonly receipt = signal<TransactionItem | null>(null);
  readonly loading = signal(false);
  readonly presets = [100, 500, 1000, 5000];

  recipient = '';
  amount: number | null = null;
  memo = '';

  ngOnInit(): void {
    this.bank.refreshAccount().subscribe();
  }


  setAmount(val: number): void {
    this.sfx.play('tap');
    this.amount = (this.amount || 0) + val;
  }

  lookup(): void {
    const q = this.recipient.trim();
    if (!q) {
      this.foundRecipient.set(null);
      return;
    }
    this.bank.lookupRecipient(q).subscribe({
      next: (r) => this.foundRecipient.set(r),
      error: (err: HttpErrorResponse) => {
        this.foundRecipient.set(null);
        this.toast.showError(err);
      },
    });
  }

  send(): void {
    const recipient = this.recipient.trim();
    if (!recipient || !this.amount || this.amount <= 0) return;
    this.loading.set(true);
    this.bank.transferBuckPix(this.recipient, this.amount, this.memo).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.sfx.play(res.sfxCue || 'transfer');
        this.receipt.set(res.transaction);
        this.uiState.showTransferSuccess(
          `Dinheiro transferido para @${res.transaction.counterpartyTag ?? recipient}`,
          res.transaction.amount
        );
        this.amount = null;
        this.memo = '';
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        this.sfx.play('error_limit');
        this.toast.showError(err);
      },
    });
  }

  closeReceipt(): void {
    this.sfx.play('tap');
    this.receipt.set(null);
  }
}
