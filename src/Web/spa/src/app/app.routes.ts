import { Routes } from '@angular/router';
import { MainLayout } from './core/layout/main-layout/main-layout';

export const routes: Routes = [
  {
    path: '',
    component: MainLayout,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        path: 'products',
        loadComponent: () =>
          import('./features/products/product-list/product-list').then((m) => m.ProductList),
      },
      {
        path: 'demo',
        loadComponent: () => import('./features/demo/demo').then((m) => m.Demo),
      },
      {
        path: 'orders',
        loadComponent: () => import('./features/placeholder/coming-soon').then((m) => m.ComingSoon),
        data: { title: 'Orders' },
      },
      {
        path: 'customers',
        loadComponent: () => import('./features/placeholder/coming-soon').then((m) => m.ComingSoon),
        data: { title: 'Customers' },
      },
      {
        path: 'settings',
        loadComponent: () => import('./features/placeholder/coming-soon').then((m) => m.ComingSoon),
        data: { title: 'Settings' },
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
