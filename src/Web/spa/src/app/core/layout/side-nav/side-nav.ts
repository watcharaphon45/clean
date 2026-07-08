import { Component, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';

interface NavItem {
  label: string;
  icon: string;
  route: string;
  badge?: string;
}

@Component({
  selector: 'app-side-nav',
  imports: [RouterLink, RouterLinkActive, MatListModule, MatIconModule],
  templateUrl: './side-nav.html',
  styleUrl: './side-nav.scss',
})
export class SideNav {
  /** Emitted after a navigation item is chosen (used to auto-close the drawer on mobile). */
  readonly navigate = output<void>();

  protected readonly mainNav: NavItem[] = [
    { label: 'Dashboard', icon: 'dashboard', route: '/dashboard' },
    { label: 'Products', icon: 'inventory_2', route: '/products', badge: '128' },
    { label: 'Orders', icon: 'shopping_cart', route: '/orders', badge: '17' },
    { label: 'Customers', icon: 'people', route: '/customers' },
  ];

  protected readonly systemNav: NavItem[] = [
    { label: 'Demo', icon: 'widgets', route: '/demo' },
    { label: 'Settings', icon: 'settings', route: '/settings' },
  ];
}
