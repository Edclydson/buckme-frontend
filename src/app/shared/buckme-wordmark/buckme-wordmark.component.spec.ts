import { TestBed } from '@angular/core/testing';
import { BuckMeWordmarkComponent } from './buckme-wordmark.component';

describe('BuckMeWordmarkComponent', () => {
  it('renders the accessible wordmark in the requested color', () => {
    TestBed.configureTestingModule({ imports: [BuckMeWordmarkComponent] });
    const fixture = TestBed.createComponent(BuckMeWordmarkComponent);
    fixture.componentRef.setInput('color', '#ffffff');
    fixture.detectChanges();

    const wordmark: HTMLElement = fixture.nativeElement;
    expect(wordmark.querySelector('svg[role="img"]')?.getAttribute('aria-label')).toBe('buckme');
    expect(wordmark.querySelector('path')?.getAttribute('stroke')).toBe('#ffffff');
  });
});
