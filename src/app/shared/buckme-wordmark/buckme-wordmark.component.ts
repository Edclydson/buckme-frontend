import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-buckme-wordmark',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './buckme-wordmark.component.html',
  styleUrl: './buckme-wordmark.component.scss',
})
export class BuckMeWordmarkComponent {
  readonly height = input<number>(36);
  readonly color = input<string>('currentColor');
}
