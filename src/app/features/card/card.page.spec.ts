import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { SoundService } from '../../core/sound.service';
import { accountFixture } from '../../testing/account.fixture';
import { VirtualCard } from '../../core/models';
import { CardPage } from './card.page';

describe('CardPage', () => {
  it('masks the card number until reveal is selected', () => {
    TestBed.configureTestingModule({
      imports: [CardPage],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: SoundService, useValue: { play: vi.fn() } },
      ],
    });
    const fixture = TestBed.createComponent(CardPage);
    const http = TestBed.inject(HttpTestingController);
    const page: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();

    const card: VirtualCard = {
      id: 'test-card',
      holderName: 'Test Account',
      cardNumber: '0000 0000 0000 1234',
      maskedNumber: '•••• •••• •••• 1234',
      cvv: '000',
      expiryMonth: 1,
      expiryYear: 2030,
      spendingLimit: 1000,
      frozen: false,
      blackCard: false,
      tierLabel: 'Starter',
    };
    http.expectOne('/api/account/me').flush(accountFixture);
    http.expectOne('/api/card').flush(card);
    fixture.detectChanges();

    expect(page.querySelector('.c-num')?.textContent).toBe(card.maskedNumber);
    page.querySelector<HTMLButtonElement>('.ctrl-grid button')?.click();
    fixture.detectChanges();

    expect(page.querySelector('.c-num')?.textContent).toBe(card.cardNumber);
    http.verify();
  });
});
