import { Routes } from '@angular/router';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { ScreeningsComponent } from './features/screenings/screenings.component';
import { HealthComponent } from './features/health/health.component';
import { TestPaymentComponent } from './features/test-payment/test-payment.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'test-payment', component: TestPaymentComponent },
  { path: 'screenings', component: ScreeningsComponent },
  { path: 'health', component: HealthComponent },
];
