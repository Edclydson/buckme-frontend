import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { SoundService } from '../../core/sound.service';
import { accountFixture } from '../../testing/account.fixture';
import { DashboardPage } from './dashboard.page';

describe('DashboardPage', () => {
  it('links to checking and hides the checking balance on request', () => {
    TestBed.configureTestingModule({
      imports: [DashboardPage],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: SoundService, useValue: { play: vi.fn() } },
      ],
    });
    const fixture = TestBed.createComponent(DashboardPage);
    const http = TestBed.inject(HttpTestingController);
    const page: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();

    http.expectOne('/api/account/me').flush(accountFixture);
    http.expectOne('/api/transactions/pending').flush([]);
    http.expectOne(({ url }) => url === '/api/transactions').flush({ items: [] });
    fixture.detectChanges();

    expect(page.querySelector('.checking-card')?.getAttribute('href')).toBe('/checking');
    expect(page.querySelector('.checking-balance')?.textContent).toContain('2,500');

    page.querySelector<HTMLButtonElement>('.cap-badge')?.click();
    fixture.detectChanges();

    expect(page.querySelector('.checking-balance')?.textContent).not.toContain('2,500');
    http.verify();
  });
});
