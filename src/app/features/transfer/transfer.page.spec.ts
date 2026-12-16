import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { SoundService } from '../../core/sound.service';
import { accountFixture } from '../../testing/account.fixture';
import { TransferPage } from './transfer.page';

describe('TransferPage', () => {
  it('shows the recipient returned by a BuckTag lookup', async () => {
    TestBed.configureTestingModule({
      imports: [TransferPage],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: SoundService, useValue: { play: vi.fn() } },
      ],
    });
    const fixture = TestBed.createComponent(TransferPage);
    const http = TestBed.inject(HttpTestingController);
    const page: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();
    await fixture.whenStable();

    http.expectOne('/api/account/me').flush(accountFixture);
    const recipient = page.querySelector<HTMLInputElement>('input[name="recipient"]')!;
    recipient.value = 'test.partner';
    recipient.dispatchEvent(new Event('input'));
    page.querySelector<HTMLButtonElement>('.lookup-row button')?.click();

    http.expectOne('/api/account/lookup?q=test.partner').flush({
      fullName: 'Test Partner',
      buckTag: 'test.partner',
      tierLabel: 'Starter',
    });
    fixture.detectChanges();

    expect(page.querySelector('.recipient-badge strong')?.textContent).toBe('Test Partner');
    http.verify();
  });
});
