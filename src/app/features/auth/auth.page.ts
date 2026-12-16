import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../core/auth.service';
import { SoundService } from '../../core/sound.service';
import { ToastService } from '../../core/toast.service';
import { BuckMeLogoComponent } from '../../shared/buckme-logo/buckme-logo.component';
import { BuckMeWordmarkComponent } from '../../shared/buckme-wordmark/buckme-wordmark.component';

@Component({
  selector: 'app-auth-page',
  standalone: true,
  imports: [FormsModule, BuckMeLogoComponent, BuckMeWordmarkComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './auth.page.html',
  styleUrl: './auth.page.scss',
})
export class AuthPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly sfx = inject(SoundService);
  protected readonly toast = inject(ToastService);

  readonly mode = signal<'login' | 'register'>('login');
  readonly loading = signal(false);

  identifier = '';
  password = '';
  fullName = '';
  buckTag = '';
  email = '';
  regPassword = '';

  setMode(m: 'login' | 'register'): void {
    this.sfx.play('tap');
    this.mode.set(m);
  }

  submitLogin(): void {
    if (!this.identifier.trim() || !this.password) return;
    this.loading.set(true);
    this.auth.login(this.identifier, this.password).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.sfx.play('tap');
        this.toast.show('success', 'signedIn', { tag: res.user.buckTag });
        this.router.navigate(['/']);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        this.sfx.play('error_limit');
        this.toast.showError(err, err.status === 401 ? 'INVALID_CREDENTIALS' : 'unavailable');
      },
    });
  }

  submitRegister(): void {
    this.loading.set(true);
    this.auth
      .register({
        fullName: this.fullName,
        email: this.email,
        buckTag: this.buckTag,
        password: this.regPassword,
      })
      .subscribe({
        next: (res) => {
          this.loading.set(false);
          this.sfx.play('tier_up');
          this.toast.show('tier', 'registered', { amount: 2500, tag: res.user.buckTag });
          this.router.navigate(['/']);
        },
        error: (err: HttpErrorResponse) => {
          this.loading.set(false);
          this.sfx.play('error_limit');
          this.toast.showError(err);
        },
      });
  }
}
