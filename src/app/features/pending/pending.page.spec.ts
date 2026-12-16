import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PendingPage } from './pending.page';

describe('PendingPage', () => {
  it('displays the empty state after loading pending transfers', () => {
    TestBed.configureTestingModule({
      imports: [PendingPage],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(PendingPage);
    const http = TestBed.inject(HttpTestingController);
    const page: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();

    expect(page.querySelector('.empty-card strong')).toBeNull();
    http.expectOne('/api/transactions/pending').flush([]);
    fixture.detectChanges();

    expect(page.querySelector('.empty-card strong')?.textContent).toBe('All caught up!');
    http.verify();
  });
});
