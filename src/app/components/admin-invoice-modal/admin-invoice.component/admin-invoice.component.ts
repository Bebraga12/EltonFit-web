import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-admin-invoice-modal',
  templateUrl: './admin-invoice.component.html',
  styleUrl: './admin-invoice.component.scss',
})
export class AdminInvoiceComponent {
  @Input() open = false;
  @Input() invoice: any | null = null;
  @Input() member: any | null = null;
  @Input() membership: any | null = null;
  @Input() payment: any | null = null;

  @Output() closed = new EventEmitter<void>();

  close(): void {
    this.closed.emit();
  }

  statusClass(status: string): string {
    if (status === 'PAID' || status === 'ACTIVE') return 'status status--ok';
    if (status === 'PENDING' || status === 'PAUSED') return 'status status--warn';
    if (status === 'OVERDUE' || status === 'CANCELLED' || status === 'INACTIVE') return 'status status--error';
    return 'status status--info';
  }
}
