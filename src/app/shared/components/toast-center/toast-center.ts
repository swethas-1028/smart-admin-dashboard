import { Component, inject } from '@angular/core';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-toast-center',
  imports: [],
  templateUrl: './toast-center.html',
  styleUrl: './toast-center.css',
})
export class ToastCenter {
  protected readonly notificationService = inject(NotificationService);
  protected readonly toasts = this.notificationService.toasts;

  protected dismiss(id: number): void {
    this.notificationService.dismiss(id);
  }
}
