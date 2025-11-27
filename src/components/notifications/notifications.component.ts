import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { DataService } from '../../services/data.service';
import { Notification } from '../../models/types';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './notifications.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationsComponent {
  private dataService = inject(DataService);

  notifications = this.dataService.notifications;
  unreadNotificationsCount = this.dataService.unreadNotificationsCount;

  markAllAsRead() {
    this.dataService.markAllAsRead();
  }

  goToNotificationLink(notification: Notification) {
    if (notification.link) {
      // Mark notification as read when clicked
      this.dataService.notifications.update(notifications => 
        notifications.map(n => n.id === notification.id ? { ...n, read: true } : n)
      );
      
      if (notification.link.view === 'invoices') {
        // This will trigger the main app component to show the detail view
        this.dataService.selectedInvoiceId.set(notification.link.id);
      }
    }
  }
}
