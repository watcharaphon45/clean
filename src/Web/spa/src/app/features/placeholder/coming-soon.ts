import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

@Component({
  selector: 'app-coming-soon',
  imports: [MatIconModule],
  template: `
    <div class="coming-soon">
      <mat-icon>construction</mat-icon>
      <h1>{{ title() }}</h1>
      <p class="muted">This section is coming soon.</p>
    </div>
  `,
  styles: `
    .coming-soon {
      display: grid;
      place-items: center;
      gap: 8px;
      padding: 64px 16px;
      text-align: center;
      color: var(--mat-sys-on-surface-variant);
    }
    .coming-soon mat-icon {
      font-size: 56px;
      width: 56px;
      height: 56px;
      color: var(--mat-sys-primary);
    }
    .coming-soon h1 { margin: 8px 0 0; color: var(--mat-sys-on-surface); }
    .muted { margin: 0; }
  `,
})
export class ComingSoon {
  private readonly route = inject(ActivatedRoute);

  protected readonly title = toSignal(
    this.route.data.pipe(map((data) => (data['title'] as string) ?? 'Coming soon')),
    { initialValue: 'Coming soon' },
  );
}
