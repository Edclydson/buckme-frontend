import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

let nextLogoUid = 0;

@Component({
  selector: 'app-buckme-logo',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './buckme-logo.component.html',
  styleUrl: './buckme-logo.component.scss',
})
export class BuckMeLogoComponent {
  private readonly uid = ++nextLogoUid;
  readonly gradId = `bmGrad-${this.uid}`;
  readonly maskId = `bmMask-${this.uid}`;

  readonly variant = input<'badge' | 'glyph'>('glyph');
  readonly size = input<number>(32);
  readonly color = input<string | null>(null);

  readonly fillColor = computed(() => {
    if (this.color()) return this.color()!;
    return this.variant() === 'badge' ? '#FFFFFF' : '#652CD8';
  });
}
