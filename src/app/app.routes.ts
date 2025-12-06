import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { InfoTicketComponent } from './components/info-ticket/info-ticket.component';
import { NewTicketComponent } from './components/new-ticket/new-ticket.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';

export const routes: Routes = [
  { path: '', component: LoginComponent },
  { path: 'login', component: LoginComponent },
  { path: 'ticket/:id', component: InfoTicketComponent },
  { path: 'new', component: NewTicketComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'tech', component: DashboardComponent },
  { path: 'user', component: DashboardComponent },
  { path: 'utente', redirectTo: 'user' },
  { path: 'tecnico', redirectTo: 'tech' },
];
