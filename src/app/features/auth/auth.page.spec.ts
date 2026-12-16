import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { SoundService } from '../../core/sound.service';
import { AuthPage } from './auth.page';

describe('AuthPage', () => {
  it('switches from sign-in to the account registration form', () => {
    TestBed.configureTestingModule({
      imports: [AuthPage],
      providers: [
        provideHttpClient(),
        provideRouter([]),
        { provide: SoundService, useValue: { play: vi.fn() } },
      ],
    });
    const fixture = TestBed.createComponent(AuthPage);
    const page: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();

    expect(page.querySelector('input[name="identifier"]')).not.toBeNull();

    page.querySelector<HTMLButtonElement>('.mode-tabs button:last-child')?.click();
    fixture.detectChanges();

    expect(page.querySelector('input[name="identifier"]')).toBeNull();
    expect(page.querySelector('input[name="buckTag"]')).not.toBeNull();
  });
});
