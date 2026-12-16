import { TestBed } from '@angular/core/testing';
import { UiStateService } from '../../core/ui-state.service';
import { TransferSuccessOverlayComponent } from './transfer-success-overlay.component';

describe('TransferSuccessOverlayComponent', () => {
  it('shows the transfer amount and dismisses the confirmation on click', () => {
    const canvas = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    try {
      TestBed.configureTestingModule({ imports: [TransferSuccessOverlayComponent] });
      const fixture = TestBed.createComponent(TransferSuccessOverlayComponent);
      const ui = TestBed.inject(UiStateService);
      const root: HTMLElement = fixture.nativeElement;
      ui.transferOverlay.set({
        id: 1,
        title: 'Transfer complete',
        subtitle: 'Funds sent',
        amount: 100,
      });
      fixture.detectChanges();

      const overlay = root.querySelector<HTMLElement>('[role="status"]');
      expect(overlay?.textContent).toContain('Funds sent');
      expect(overlay?.querySelector('.tx-amt')?.textContent).toBe('$100');
      overlay?.click();
      fixture.detectChanges();

      expect(root.querySelector('[role="status"]')).toBeNull();
    } finally {
      canvas.mockRestore();
    }
  });
});
