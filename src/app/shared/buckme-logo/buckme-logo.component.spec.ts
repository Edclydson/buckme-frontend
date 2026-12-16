import { TestBed } from '@angular/core/testing';
import { BuckMeLogoComponent } from './buckme-logo.component';

describe('BuckMeLogoComponent', () => {
  it('adds a gradient to the badge variant', () => {
    TestBed.configureTestingModule({ imports: [BuckMeLogoComponent] });
    const fixture = TestBed.createComponent(BuckMeLogoComponent);
    const logo: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();

    expect(logo.querySelector('linearGradient')).toBeNull();
    fixture.componentRef.setInput('variant', 'badge');
    fixture.detectChanges();

    const gradientId = logo.querySelector('linearGradient')?.id;
    expect(gradientId).toBeTruthy();
    expect(logo.querySelector('circle')?.getAttribute('fill')).toBe(`url(#${gradientId})`);
  });
});
