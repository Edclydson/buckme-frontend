import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { BankService } from '../../core/bank.service';
import { SoundService } from '../../core/sound.service';
import { ToastService } from '../../core/toast.service';
import { UiStateService } from '../../core/ui-state.service';
import { PendingTransactionItem } from '../../core/models';

@Component({
  selector: 'app-pending-page',
  standalone: true,
  imports: [CurrencyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pending.page.html',
  styleUrl: './pending.page.scss',
})
export class PendingPage implements OnInit {
  private readonly bank = inject(BankService);
  private readonly sfx = inject(SoundService);
  private readonly uiState = inject(UiStateService);
  protected readonly toast = inject(ToastService);

  readonly items = this.bank.pending;
  readonly loading = signal(false);
  readonly selectedId = signal<string | null>(null);
  readonly busyId = signal<string | null>(null);

  ngOnInit(): void {
    this.loading.set(true);
    this.bank.loadPending().subscribe({
      next: (list) => {
        this.loading.set(false);
        if (list.length > 0 && !this.selectedId()) {
          this.selectedId.set(list[0].id);
        }
      },
      error: () => this.loading.set(false),
    });
  }

  tap(): void {
    this.sfx.play('tap');
  }

  select(item: PendingTransactionItem): void {
    this.sfx.play('tap');
    this.selectedId.set(item.id);
  }

  claim(item: PendingTransactionItem): void {
    this.busyId.set(item.id);
    this.bank.claimPending(item.id).subscribe({
      next: (res) => {
        this.busyId.set(null);
        this.sfx.play(res.sfxCue || 'deposit');
        this.uiState.showTransferSuccess(`Recebido de ${item.senderName}!`, item.amount);
      },
      error: (err: HttpErrorResponse) => {
        this.busyId.set(null);
        this.sfx.play('error_limit');
        this.toast.showError(err);
      },
    });
  }

  decline(item: PendingTransactionItem): void {
    this.busyId.set(item.id);
    this.bank.declinePending(item.id).subscribe({
      next: () => {
        this.busyId.set(null);
        this.sfx.play('tap');
        this.toast.show('success', 'payoutDeclined', { name: item.senderName });
      },
      error: (err: HttpErrorResponse) => {
        this.busyId.set(null);
        this.toast.showError(err);
      },
    });
  }
}
