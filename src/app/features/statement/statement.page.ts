import { ToastService } from '../../core/toast.service';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { BankService } from '../../core/bank.service';
import { SoundService } from '../../core/sound.service';
import { TransactionItem } from '../../core/models';

@Component({
  selector: 'app-statement-page',
  standalone: true,
  imports: [CurrencyPipe, DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './statement.page.html',
  styleUrl: './statement.page.scss',
})
export class StatementPage implements OnInit {
  protected readonly toast = inject(ToastService);
  private readonly bank = inject(BankService);
  private readonly sfx = inject(SoundService);

  readonly activeFilter = signal('ALL');
  readonly items = signal<TransactionItem[]>([]);
  readonly loading = signal(false);

  readonly filters = [
    { key: 'ALL', label: 'All' },
    { key: 'IN', label: 'In' },
    { key: 'OUT', label: 'Out' },
    { key: 'SAVINGS', label: 'Savings' },
    { key: 'ATM', label: 'ATM' },
  ];

  ngOnInit(): void {
    this.load('ALL');
  }

  selectFilter(key: string): void {
    this.sfx.play('tap');
    this.activeFilter.set(key);
    this.load(key);
  }

  private load(filter: string): void {
    this.loading.set(true);
    this.bank.getStatement(filter, 0, 40).subscribe({
      next: (res) => {
        this.items.set(res.items);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  icon(type: TransactionItem['type']): string {
    switch (type) {
      case 'BUCKPIX_SENT': return '↗';
      case 'BUCKPIX_RECEIVED': return '↙';
      case 'BUCK_YOURSELF': return '🐷';
      case 'SAVINGS_WITHDRAW': return '🔓';
      case 'ATM_DEPOSIT': return '💵';
      case 'ATM_WITHDRAW': return '🏧';
      default: return '★';
    }
  }
}
