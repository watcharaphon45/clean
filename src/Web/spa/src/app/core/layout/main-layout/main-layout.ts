import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import { BreakpointObserver } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

import { Header } from '../header/header';
import { SideNav } from '../side-nav/side-nav';

@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, MatSidenavModule, Header, SideNav],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss',
})
export class MainLayout {
  private readonly breakpointObserver = inject(BreakpointObserver);

  /** Below 960px the sidenav collapses into an overlay drawer. */
  protected readonly isCompact = toSignal(
    this.breakpointObserver.observe('(max-width: 959.98px)').pipe(map((state) => state.matches)),
    { initialValue: false },
  );

  protected onNavigate(drawer: MatSidenav): void {
    if (this.isCompact()) {
      drawer.close();
    }
  }
}
