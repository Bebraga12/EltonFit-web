import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';
import { LoginComponent } from './pages/auth/auth.component/login.component';
import { RegisterComponent } from './pages/auth/auth.component/register.component';
import { LayoutComponent } from './layout/layout.component/layout.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component/dashboard.component';
import { PlansComponent } from './pages/plans/plans.component/plans.component';
import { MembershipsComponent } from './pages/memberships/memberships.component/memberships.component';
import { InvoicesComponent } from './pages/invoices/invoices.component/invoices.component';
import { PaymentsComponent } from './pages/payments/payments.component/payments.component';
import { MemberAreaComponent } from './pages/member-area/member-area.component/member-area.component';
import { MemberPlansComponent } from './pages/member-plans/member-plans.component/member-plans.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', component: DashboardComponent, canActivate: [adminGuard] },
      { path: 'plans', component: PlansComponent, canActivate: [adminGuard] },
      { path: 'memberships', component: MembershipsComponent, canActivate: [adminGuard] },
      { path: 'member-area', component: MemberAreaComponent },
      { path: 'invoices', component: InvoicesComponent },
      { path: 'member-plans', component: MemberPlansComponent },
      { path: 'payments/:invoiceId', component: PaymentsComponent },
      { path: '', pathMatch: 'full', redirectTo: 'member-area' },
    ],
  },
  { path: '**', redirectTo: '' },
];
