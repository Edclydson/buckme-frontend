import { TestBed } from '@angular/core/testing';
import { BuckMeMascotComponent } from './buckme-mascot.component';

describe('BuckMeMascotComponent', () => {
  it('updates the stage when the mascot tier changes', () => {
    TestBed.configureTestingModule({ imports: [BuckMeMascotComponent] });
    const fixture = TestBed.createComponent(BuckMeMascotComponent);
    const mascot: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();

    expect(mascot.querySelector('.tier-starter .mascot-img')?.getAttribute('src')).toContain(
      'starter',
    );
    fixture.componentRef.setInput('tier', 'VICE_VIP');
    fixture.detectChanges();

    expect(mascot.querySelector('.tier-vice_vip .mascot-img')?.getAttribute('src')).toContain(
      'vice_vip',
    );
  });
});
