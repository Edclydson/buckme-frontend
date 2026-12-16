import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { SoundService } from '../../core/sound.service';
import { accountFixture } from '../../testing/account.fixture';
import { AtmPage } from './atm.page';

describe('AtmPage', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AtmPage],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: SoundService, useValue: { play: vi.fn() } },
      ],
    });
  });

  it('opens on the ATM menu with the balance and navigation links', () => {
    const fixture = TestBed.createComponent(AtmPage);
    const http = TestBed.inject(HttpTestingController);
    const page: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();

    expect(page.querySelector<HTMLButtonElement>('.terminal-option')?.disabled).toBe(true);
    http.expectOne('/api/account/me').flush(accountFixture);
    fixture.detectChanges();

    expect(page.querySelector<HTMLButtonElement>('.terminal-option')?.disabled).toBe(false);
    expect(page.querySelector('.terminal-balance')?.textContent?.trim()).toBe('$2.500');
    expect(page.querySelector('.terminal-options a')?.getAttribute('href')).toBe('/statement');
    expect(page.querySelector('.terminal-exit')?.getAttribute('href')).toBe('/');
    expect(page.querySelector('form')).toBeNull();
    http.verify();
  });

  it('opens each cash operation from the menu and lets the user return', () => {
    const fixture = TestBed.createComponent(AtmPage);
    const http = TestBed.inject(HttpTestingController);
    const page: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();

    http.expectOne('/api/account/me').flush(accountFixture);
    fixture.detectChanges();

    page.querySelector<HTMLButtonElement>('.terminal-options button:first-of-type')?.click();
    fixture.detectChanges();
    expect(page.querySelector('#atm-deposit')).not.toBeNull();

    page.querySelector<HTMLButtonElement>('.deposit-actions button[type="button"]')?.click();
    fixture.detectChanges();
    expect(page.querySelector('form')).toBeNull();

    page.querySelector<HTMLButtonElement>('.terminal-options button:nth-of-type(2)')?.click();
    fixture.detectChanges();

    expect(page.querySelector('button[type="submit"]')?.textContent).toContain(
      'Dispense Pocket Cash',
    );
    expect(page.querySelector('.terminal-operation .purple')?.textContent).toBe('$2.500');
    expect(page.querySelector('.terminal-operation form .chips')?.textContent).toContain('+$2.000');
    http.verify();
  });

  it('caps the suggested deposit at the available room and sends the confirmed amount', async () => {
    const fixture = TestBed.createComponent(AtmPage);
    const http = TestBed.inject(HttpTestingController);
    const page: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();

    const account = { ...accountFixture, checkingLimit: 2650.25 };
    http.expectOne('/api/account/me').flush(account);
    fixture.detectChanges();
    page.querySelector<HTMLButtonElement>('.terminal-options button')?.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const amount = page.querySelector<HTMLInputElement>('#deposit-amount')!;
    expect(amount.valueAsNumber).toBe(150.25);
    expect(page.querySelector('#deposit-limit')?.textContent).toContain('$2.650,25');
    expect(page.querySelector('.deposit-value span')?.textContent).toBe('$150,25');

    amount.value = '160';
    amount.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    const confirm = page.querySelector<HTMLButtonElement>('.deposit-confirm')!;
    expect(confirm.disabled).toBe(true);

    page.querySelector<HTMLButtonElement>('.deposit-max')?.click();
    fixture.detectChanges();
    confirm.click();
    const deposit = http.expectOne({ method: 'POST', url: '/api/transactions/atm/deposit' });
    expect(deposit.request.body).toEqual({ amount: 150.25 });
    fixture.detectChanges();
    expect(confirm.disabled).toBe(true);
    const play = TestBed.inject(SoundService).play;
    expect(play).not.toHaveBeenCalledWith('transfer');
    expect(page.querySelector('.terminal-success')).toBeNull();

    vi.useFakeTimers();
    try {
      deposit.flush({
        account: { ...account, checkingBalance: account.checkingLimit },
        transaction: { amount: 150.25 },
        sfxCue: 'deposit',
      });
      fixture.detectChanges();

      expect(play).toHaveBeenLastCalledWith('transfer');
      expect(page.querySelector('.terminal-success[role="status"] app-buckme-wordmark')).not.toBeNull();
      expect(page.querySelector('.terminal-header, .terminal-footer')).toBeNull();

      vi.advanceTimersByTime(3350);
      fixture.detectChanges();

      expect(page.querySelector('.terminal-success')).toBeNull();
      expect(page.querySelector('.terminal-options a')?.getAttribute('href')).toBe('/statement');
    } finally {
      vi.useRealTimers();
    }
    http.verify();
  });

  it('offers a retry when the account cannot be loaded', () => {
    const fixture = TestBed.createComponent(AtmPage);
    const http = TestBed.inject(HttpTestingController);
    const page: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();

    http.expectOne('/api/account/me').flush(null, { status: 503, statusText: 'Unavailable' });
    fixture.detectChanges();

    page.querySelector<HTMLButtonElement>('.terminal-options button:last-child')?.click();
    http.expectOne('/api/account/me').flush(accountFixture);
    fixture.detectChanges();

    expect(page.querySelector('.terminal-body [role="status"]')).toBeNull();
    expect(page.querySelector<HTMLButtonElement>('.terminal-option')?.disabled).toBe(false);
    http.verify();
  });
});
