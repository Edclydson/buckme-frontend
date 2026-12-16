import { ToastService } from '../../core/toast.service';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BankService } from '../../core/bank.service';
import { SoundService } from '../../core/sound.service';
import { TransactionItem } from '../../core/models';
import { BuckMeLogoComponent } from '../../shared/buckme-logo/buckme-logo.component';
import { BuckMeWordmarkComponent } from '../../shared/buckme-wordmark/buckme-wordmark.component';
import { BuckMeMascotComponent } from '../../shared/buckme-mascot/buckme-mascot.component';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, RouterLink, BuckMeLogoComponent, BuckMeWordmarkComponent, BuckMeMascotComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard.page.html',
  styleUrl: './dashboard.page.scss',
})
export class DashboardPage implements OnInit {
  protected readonly toast = inject(ToastService);
  private readonly bank = inject(BankService);
  private readonly sfx = inject(SoundService);

  readonly account = this.bank.account;
  readonly pending = this.bank.pending;
  readonly recent = signal<TransactionItem[]>([]);
  readonly hideBalances = signal(false);
  readonly perksOpen = signal(false);
  readonly openFaq = signal<number | null>(null);

  readonly perks = [
    { code: 'STARTER', swatch: 'sw-purple', title: 'Um Buckado Pobre', limit: 'Até $15K', desc: 'Conta corrente roxo-magenta, BuckPix grátis e Poupança família.' },
    { code: 'HUSTLER', swatch: 'sw-silver', title: 'No Buck do Rolê', limit: 'Até $100K', desc: 'Cartão prata metálico, limite até $100K e mascote com moedas.' },
    { code: 'VICE_VIP', swatch: 'sw-gold', title: 'Vice VIP', limit: 'Até $500K', desc: 'Cartão dourado e limite VIP para grandes movimentações.' },
    { code: 'PREMIUM_BLACK', swatch: 'sw-black', title: 'BuckMe Black', limit: 'Até $2M', desc: 'Cartão preto premium, abertura e ícone do app exclusivos.' },
  ];

  readonly faqs = [
    { q: 'Como funcionam os limites?', a: 'Seu limite da conta corrente cresce conforme o saldo da Poupança família: $15K (Roxo), $100K (Prata), $500K (Ouro) e $2M (Black Premium). No bolso, o teto é de $20K.' },
    { q: 'Quando vou subir de nível?', a: 'Ao atingir $10K, $50K e $250K na Poupança família, sua conta sobe de nível automaticamente, liberando novo cartão, mascote e limite.' },
    { q: 'Como transferir pelo BuckPix?', a: 'Toque em BuckPix, informe a @bucktag ou e-mail do destinatário, digite o valor e confirme. A transferência cai na hora sem tarifa.' },
    { q: 'A poupança família fica protegida?', a: 'Sim! Com a Trava do Cofre ativada nas configurações da Poupança família, seu saldo fica protegido contra gastos impulsivos.' },
  ];

  readonly remainingToGoal = computed(() => {
    const acc = this.account();
    if (!acc || !acc.nextTierRequiredSavings) return 0;
    return Math.max(0, acc.nextTierRequiredSavings - acc.savingsBalance);
  });

  readonly goalPercent = computed(() => {
    const acc = this.account();
    if (!acc) return 0;
    if (!acc.nextTierRequiredSavings) return 100;
    return Math.min(100, Math.max(4, Math.round((acc.savingsBalance / acc.nextTierRequiredSavings) * 100)));
  });

  readonly mascotMood = computed<'sad' | 'happy' | 'vip'>(() => {
    const acc = this.account();
    if (!acc) return 'sad';
    if (acc.tier === 'PREMIUM_BLACK' || acc.tier === 'VICE_VIP') return 'vip';
    if (acc.savingsBalance >= 10000) return 'happy';
    return 'sad';
  });

  readonly checkingTheme = computed<'purple' | 'silver' | 'gold' | 'black'>(() => {
    const acc = this.account();
    if (!acc) return 'purple';
    if (acc.tier === 'PREMIUM_BLACK' || acc.checkingLimit > 500000) return 'black';
    if (acc.tier === 'VICE_VIP' || acc.checkingLimit > 100000) return 'gold';
    if (acc.tier === 'HUSTLER' || acc.checkingLimit > 15000) return 'silver';
    return 'purple';
  });

  readonly cardForegroundColor = computed(() => {
    const theme = this.checkingTheme();
    if (theme === 'silver') return '#1F2536';
    if (theme === 'gold') return '#2D1D04';
    return '#FFFFFF';
  });

  readonly cardWatermarkColor = computed(() => {
    const theme = this.checkingTheme();
    if (theme === 'silver') return 'rgba(31,37,54,0.11)';
    if (theme === 'gold') return 'rgba(45,29,4,0.11)';
    if (theme === 'black') return 'rgba(255,255,255,0.12)';
    return 'rgba(255,255,255,0.16)';
  });

  ngOnInit(): void {
    this.bank.refreshAccount().subscribe();
    this.bank.loadPending().subscribe();
    this.bank.getStatement('ALL', 0, 5).subscribe((res) => this.recent.set(res.items));
  }

  toggleHide(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.sfx.play('tap');
    this.hideBalances.update((v) => !v);
  }

  tap(): void {
    this.sfx.play('tap');
  }

  togglePerks(): void {
    this.sfx.play('tap');
    this.perksOpen.update((v) => !v);
  }

  toggleFaq(index: number): void {
    this.sfx.play('tap');
    this.openFaq.update((cur) => (cur === index ? null : index));
  }

  txIcon(type: TransactionItem['type']): string {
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
