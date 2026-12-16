import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { accountFixture } from '../../testing/account.fixture';
import { CheckingPage } from './checking.page';

describe('CheckingPage', () => {
  it('renders the account number and checking balance', () => {
    TestBed.configureTestingModule({
      imports: [CheckingPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    const fixture = TestBed.createComponent(CheckingPage);
    const http = TestBed.inject(HttpTestingController);
    const page: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();

    http.expectOne('/api/account/me').flush(accountFixture);
    fixture.detectChanges();

    expect(page.querySelector('.meta-strip')?.textContent).toContain(accountFixture.accountNumber);
    expect(page.querySelector('.balance')?.textContent).toContain('2,500');
    http.verify();
  });
});
