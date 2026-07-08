import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-dashboard',
  imports: [MatIconModule],
  template: `
    <header class="page-head">
      <h1>Dashboard</h1>
      <p class="muted">Overview of your catalog and recent activity.</p>
    </header>

    <div class="placeholder">
      <mat-icon>insights</mat-icon>
      <p>Dashboard widgets will appear here.</p>
    </div>
  `,
  styles: `
    :host { display: block; }
    .page-head h1 { margin: 0; font-size: 1.6rem; letter-spacing: -0.02em; }
    .muted { color: var(--mat-sys-on-surface-variant); margin: 4px 0 0; }
    .placeholder {
      margin-top: 48px;
      display: grid;
      place-items: center;
      gap: 12px;
      color: var(--mat-sys-on-surface-variant);
    }
    .placeholder mat-icon { font-size: 48px; width: 48px; height: 48px; }
  `,
})
export class Dashboard {}
