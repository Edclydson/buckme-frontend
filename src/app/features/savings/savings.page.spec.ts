import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { SoundService } from '../../core/sound.service';
import { accountFixture } from '../../testing/account.fixture';
import { SavingsPage } from './savings.page';

describe('SavingsPage', () => {
  it('opens the amount view from the family savings overview', () => {
    TestBed.configureTestingModule({
      imports: [SavingsPage],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: SoundService, useValue: { play: vi.fn() } },
      ],
    });
    const fixture = TestBed.createComponent(SavingsPage);
    const http = TestBed.inject(HttpTestingController);
    const page: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();

    http.expectOne('/api/account/me').flush(accountFixture);
    fixture.detectChanges();

    expect(page.querySelector('.ov-amount')?.textContent).toContain('$200');
    page.querySelector<HTMLButtonElement>('.buck-cta-ring')?.click();
    fixture.detectChanges();

    expect(page.querySelector('.overview-card')).toBeNull();
    expect(page.querySelector('.amount-screen input[type="number"]')).not.toBeNull();
    http.verify();
  });
});
