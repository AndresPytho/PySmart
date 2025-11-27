import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { DataService } from './services/data.service';

import { DashboardComponent } from './components/dashboard/dashboard.component';
import { InvoiceListComponent } from './components/invoices/invoice-list.component';
import { AssistantComponent } from './components/assistant/assistant.component';
import { ClientsComponent } from './components/clients/clients.component';
import { InventoryComponent } from './components/inventory/inventory.component';
import { ProfileComponent } from './components/profile/profile.component';
import { InvoiceDetailComponent } from './components/invoices/invoice-detail.component';
import { NotificationsComponent } from './components/notifications/notifications.component';
import { FinancesComponent } from './components/finances/finances.component';

type View = 'dashboard' | 'invoices' | 'clients' | 'inventory' | 'assistant' | 'profile' | 'notifications' | 'finances';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    CommonModule,
    DashboardComponent,
    InvoiceListComponent,
    AssistantComponent,
    ClientsComponent,
    InventoryComponent,
    ProfileComponent,
    InvoiceDetailComponent,
    NotificationsComponent,
    FinancesComponent,
  ],
})
export class AppComponent {
  private dataService = inject(DataService);
  
  activeView = signal<View>('dashboard');
  mobileMenuOpen = signal(false);
  selectedInvoiceId = this.dataService.selectedInvoiceId;
  user = this.dataService.user;
  unreadNotificationsCount = this.dataService.unreadNotificationsCount;

  navItems = [
    { id: 'dashboard', name: 'Dashboard', icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M3.75 3v11.25A2.25 2.25 0 006 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0118 16.5h-2.25m-7.5 0h7.5m-7.5 0l-1 1.5m-5-1.5l1 1.5m0 0l.5 1.5m-4-3l-1 1.5m1-1.5l.5 1.5m7.5-3l-1 1.5m1-1.5l-.5 1.5M12 18.75l-1.5.75m-3-3.75l-1.5-.75m1.5.75l1.5.75m3-3.75l1.5-.75m-1.5.75l-1.5.75" />' },
    { id: 'invoices', name: 'Facturas', icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />' },
    { id: 'finances', name: 'Finanzas', icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />' },
    { id: 'clients', name: 'Clientes', icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-4.663M12 12a3 3 0 100-6 3 3 0 000 6z" />' },
    { id: 'inventory', name: 'Inventario', icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />' },
    { id: 'assistant', name: 'Asistente IA', icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M8.25 3v1.5M4.5 8.25H3m18 0h-1.5M4.5 12H3m18 0h-1.5m-15 3.75H3m4.5-4.5V21" /><path stroke-linecap="round" stroke-linejoin="round" d="M12.75 3v1.5M16.5 8.25H15M16.5 12H15m-1.5 3.75H15M19.5 8.25V21" />' },
  ];

  changeView(view: View) {
    if (this.selectedInvoiceId()) {
      this.dataService.selectedInvoiceId.set(null);
    }
    this.activeView.set(view);
    this.mobileMenuOpen.set(false);
  }

  goToProfile() {
    if (this.selectedInvoiceId()) {
      this.dataService.selectedInvoiceId.set(null);
    }
    this.activeView.set('profile');
    this.mobileMenuOpen.set(false);
  }

  goToNotifications() {
    if (this.selectedInvoiceId()) {
      this.dataService.selectedInvoiceId.set(null);
    }
    this.activeView.set('notifications');
    this.mobileMenuOpen.set(false);
  }
}
