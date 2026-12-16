import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Subscription, filter } from 'rxjs';
import { AuthService } from './core/auth.service';
import { SoundService } from './core/sound.service';
import { ToastService } from './core/toast.service';
import { UiStateService } from './core/ui-state.service';
import { BuckMeLogoComponent } from './shared/buckme-logo/buckme-logo.component';
import { BuckMeWordmarkComponent } from './shared/buckme-wordmark/buckme-wordmark.component';
import { TransferSuccessOverlayComponent } from './shared/transfer-success-overlay/transfer-success-overlay.component';

const jason = { name: 'Jason Duval', portrait: 'av-jason' };
const lucia = { name: 'Lucia Caminos', portrait: 'av-lucia' };

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, BuckMeLogoComponent, BuckMeWordmarkComponent, TransferSuccessOverlayComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App implements OnInit, OnDestroy {
  readonly auth = inject(AuthService);
  readonly sfx = inject(SoundService);
  readonly toast = inject(ToastService);
  readonly uiState = inject(UiStateService);
  private readonly router = inject(Router);

  private navSub?: Subscription;
  private routeStack: string[] = [];
  private goingBack = false;

  readonly currentPath = signal(this.normalizePath(this.router.url));

  readonly isInternalPage = computed(() => {
    const path = this.currentPath();
    return path !== '/' && path !== '' && !path.startsWith('/auth');
  });

  readonly isWide = computed(() => this.currentPath() === '/');

  readonly isAuthPage = computed(() => this.currentPath().startsWith('/auth'));

  readonly isAtmPage = computed(() => this.currentPath() === '/atm');

  readonly isCrimsonHeader = computed(() => this.currentPath().startsWith('/pending'));

  readonly headerTitle = computed(() => {
    const override = this.uiState.subHeader();
    if (override?.title) return override.title;
    const path = this.currentPath();
    if (path.startsWith('/checking')) return 'Checking Account';
    if (path.startsWith('/pending')) return 'Pending Transaction';
    if (path.startsWith('/savings')) return 'Poupança família';
    if (path.startsWith('/transfer')) return 'BuckPix';
    if (path.startsWith('/card')) return 'Cartão virtual';
    if (path.startsWith('/statement')) return 'Extrato';
    return 'buckme';
  });

  protected readonly profilePortraits = computed(() => {
    switch (this.auth.user()?.buckTag) {
      case 'jason.duval':
        return [jason, lucia];
      case 'lucia.caminos':
        return [lucia, jason];
      default:
        return [];
    }
  });

  readonly showSplash = signal(true);
  readonly splashFading = signal(false);

  ngOnInit(): void {
    this.syncPath(this.router.url);
    this.navSub = this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => this.syncPath(event.urlAfterRedirects));

    setTimeout(() => {
      this.splashFading.set(true);
      this.uiState.splashVisible.set(false);
    }, 1250);
    setTimeout(() => this.showSplash.set(false), 1650);
  }

  ngOnDestroy(): void {
    this.navSub?.unsubscribe();
  }

  private normalizePath(url: string): string {
    const clean = (url || '/').split('?')[0].split('#')[0];
    return clean || '/';
  }

  private syncPath(url: string): void {
    const path = this.normalizePath(url);
    this.currentPath.set(path);
    if (path === '/' || path.startsWith('/auth')) {
      this.routeStack = [];
    } else if (!this.goingBack) {
      if (this.routeStack[this.routeStack.length - 1] !== url) {
        this.routeStack.push(url);
      }
    }
    this.goingBack = false;
  }

  goBack(): void {
    this.sfx.play('tap');
    const override = this.uiState.subHeader();
    if (override?.onBack) {
      override.onBack();
      return;
    }
    if (this.routeStack.length > 0) {
      this.routeStack.pop();
    }
    const prev = this.routeStack[this.routeStack.length - 1] || '/';
    this.goingBack = true;
    this.router.navigateByUrl(prev);
  }

  onHeaderAction(): void {
    const action = this.uiState.subHeader()?.onAction;
    if (action) {
      action();
    }
  }

  dismissSplash(): void {
    this.sfx.play('tap');
    this.splashFading.set(true);
    this.uiState.splashVisible.set(false);
    setTimeout(() => this.showSplash.set(false), 260);
  }

  tap(): void {
    this.sfx.play('tap');
  }

  logout(): void {
    this.sfx.play('tap');
    this.auth.logout();
  }
}
