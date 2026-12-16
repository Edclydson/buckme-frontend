import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { SoundService } from '../../core/sound.service';
import { StatementPage } from './statement.page';

describe('StatementPage', () => {
  it('requests incoming transactions when the In filter is clicked', () => {
    TestBed.configureTestingModule({
      imports: [StatementPage],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: SoundService, useValue: { play: vi.fn() } },
      ],
    });
    const fixture = TestBed.createComponent(StatementPage);
    const http = TestBed.inject(HttpTestingController);
    const page: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();

    http.expectOne('/api/transactions?filter=ALL&page=0&size=40').flush({ items: [] });
    fixture.detectChanges();

    page.querySelector<HTMLButtonElement>('.filters button:nth-child(2)')?.click();
    http.expectOne('/api/transactions?filter=IN&page=0&size=40').flush({ items: [] });
    fixture.detectChanges();

    expect(page.querySelector('.filters .active')?.textContent?.trim()).toBe('In');
    http.verify();
  });
});
