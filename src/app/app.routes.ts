import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';

export const routes: Routes = [
  {
    path: 'auth',
    loadComponent: () => import('./features/auth/auth.page').then((m) => m.AuthPage),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./features/dashboard/dashboard.page').then((m) => m.DashboardPage),
  },
  {
    path: 'checking',
    canActivate: [authGuard],
    loadComponent: () => import('./features/checking/checking.page').then((m) => m.CheckingPage),
  },
  {
    path: 'pending',
    canActivate: [authGuard],
    loadComponent: () => import('./features/pending/pending.page').then((m) => m.PendingPage),
  },
  {
    path: 'transfer',
    canActivate: [authGuard],
    loadComponent: () => import('./features/transfer/transfer.page').then((m) => m.TransferPage),
  },
  {
    path: 'savings',
    canActivate: [authGuard],
    loadComponent: () => import('./features/savings/savings.page').then((m) => m.SavingsPage),
  },
  {
    path: 'atm',
    canActivate: [authGuard],
    loadComponent: () => import('./features/atm/atm.page').then((m) => m.AtmPage),
  },
  {
    path: 'card',
    canActivate: [authGuard],
    loadComponent: () => import('./features/card/card.page').then((m) => m.CardPage),
  },
  {
    path: 'statement',
    canActivate: [authGuard],
    loadComponent: () => import('./features/statement/statement.page').then((m) => m.StatementPage),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
