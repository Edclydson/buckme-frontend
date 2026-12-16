import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { App } from './app';
import { AuthService } from './core/auth.service';
import { UiStateService } from './core/ui-state.service';

@Component({ standalone: true, template: '<p>Dummy</p>' })
class DummyInternalPage {}

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([
          { path: '', component: DummyInternalPage },
          { path: 'transfer', component: DummyInternalPage },
          { path: 'atm', component: DummyInternalPage },
        ]),
        provideHttpClient(),
      ],
    }).compileComponents();
  });

  it('should create the BuckMe shell', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('renders a normal website shell (top nav, no phone frame) on Home', () => {
    const fixture = TestBed.createComponent(App);
    const auth = TestBed.inject(AuthService);
    auth.token.set('test-token');
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.brand-logo .b-glyph')).toBeTruthy();
    expect(compiled.querySelector('.phone-shell')).toBeNull();
    expect(compiled.querySelector('.site-nav')).toBeTruthy();
    expect(compiled.querySelector('.page-bar')).toBeNull();
  });

  it('shows a back button and page title bar on internal screens', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    fixture.detectChanges();

    await router.navigateByUrl('/transfer');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.brand-logo')).toBeTruthy();
    expect(compiled.querySelector('.page-bar .back-nav-btn')).toBeTruthy();
    expect(compiled.querySelector('.header-page-title')?.textContent?.trim()).toBe('BuckPix');
  });

  it('lets the ATM own the viewport and restores site navigation on exit', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    const shell: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();

    await router.navigateByUrl('/atm');
    fixture.detectChanges();

    expect(shell.querySelector('main.atm-layout p')?.textContent).toBe('Dummy');
    expect(shell.querySelector('.site-header, .page-bar, .site-footer')).toBeNull();

    await router.navigateByUrl('/');
    fixture.detectChanges();

    expect(shell.querySelector('main.atm-layout')).toBeNull();
    expect(shell.querySelector('.site-header')).not.toBeNull();
    expect(shell.querySelector('.site-footer')).not.toBeNull();
  });

  it('applies premium dark-magenta styling to splash and app icon in PREMIUM_BLACK tier', () => {
    const fixture = TestBed.createComponent(App);
    const uiState = TestBed.inject(UiStateService);
    uiState.setPremiumTheme(true);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.splash-overlay.premium-theme')).toBeTruthy();
    expect(compiled.querySelector('.splash-premium-tag')?.textContent?.trim()).toBe('PREMIUM');
    expect(compiled.querySelector('.brand-logo.premium-icon')).toBeTruthy();

    uiState.setPremiumTheme(false);
  });

  it.each([
    ['jason.duval', 'Jason Duval', 'Lucia Caminos', 'av-jason'],
    ['lucia.caminos', 'Lucia Caminos', 'Jason Duval', 'av-lucia'],
  ])('shows the signed-in portrait first for %s', (buckTag, fullName, partner, portrait) => {
    const fixture = TestBed.createComponent(App);
    const auth = TestBed.inject(AuthService);
    auth.token.set('test-token');
    auth.user.set({ id: 'test-user', fullName, buckTag, email: 'test@example.com', avatarColor: '#ffffff' });

    fixture.detectChanges();

    const shell: HTMLElement = fixture.nativeElement;
    const primary = shell.querySelector('.av-primary');
    expect(primary?.classList.contains(portrait)).toBe(true);
    expect(primary?.getAttribute('aria-label')).toBe(fullName);
    expect(shell.querySelector('.av-partner')?.getAttribute('aria-label')).toBe(partner);
  });

});
