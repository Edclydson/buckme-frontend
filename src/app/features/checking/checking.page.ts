import { ChangeDetectionStrategy, Component, OnInit, computed, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BankService } from '../../core/bank.service';
import { SoundService } from '../../core/sound.service';
import { BuckMeLogoComponent } from '../../shared/buckme-logo/buckme-logo.component';
import { BuckMeWordmarkComponent } from '../../shared/buckme-wordmark/buckme-wordmark.component';

@Component({
  selector: 'app-checking-page',
  standalone: true,
  imports: [CurrencyPipe, RouterLink, BuckMeLogoComponent, BuckMeWordmarkComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './checking.page.html',
  styleUrl: './checking.page.scss',
})
export class CheckingPage implements OnInit {
  private readonly bank = inject(BankService);
  private readonly sfx = inject(SoundService);

  readonly account = this.bank.account;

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
    return 'rgba(255,255,255,0.15)';
  });

  ngOnInit(): void {
    this.bank.refreshAccount().subscribe();
  }

  tap(): void {
    this.sfx.play('tap');
  }

  formatCompactLimit(val: number): string {
    if (val >= 1_000_000) {
      return `$${Math.round(val / 1_000_000)}M`;
    }
    if (val >= 1_000) {
      return `$${Math.round(val / 1_000)}K`;
    }
    return `$${val}`;
  }
}
