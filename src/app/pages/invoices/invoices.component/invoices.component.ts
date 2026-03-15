import { Component, computed, inject, signal } from '@angular/core';
import { ApiService } from '../../../core/services/api.service';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { AdminInvoiceComponent } from '../../../components/admin-invoice-modal/admin-invoice.component/admin-invoice.component';

@Component({
  selector: 'app-invoices',
  imports: [RouterLink, AdminInvoiceComponent],
  templateUrl: './invoices.component.html',
  styleUrl: '../../shared.page.scss',
})
export class InvoicesComponent {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);

  invoices = signal<any[]>([]);
  memberships = signal<any[]>([]);
  members = signal<any[]>([]);
  payments = signal<any[]>([]);

  selectedInvoice = signal<any | null>(null);
  showDetailsModal = signal(false);

  isAdmin = computed(() => this.auth.isAdmin());
  openInvoices = computed(() => this.invoices().filter((i) => i.status !== 'PAID'));
  paidInvoices = computed(() => this.invoices().filter((i) => i.status === 'PAID'));

  selectedMembership = computed(() => {
    const inv = this.selectedInvoice();
    if (!inv) return null;
    return this.memberships().find((m) => m.id === inv.membershipId) || null;
  });

  selectedMember = computed(() => {
    const membership = this.selectedMembership();
    if (!membership) return null;
    return this.members().find((m) => m.id === membership.memberId) || null;
  });

  selectedPayment = computed(() => {
    const inv = this.selectedInvoice();
    if (!inv) return null;
    return this.payments().find((p) => p.invoiceId === inv.id) || null;
  });

  ngOnInit(): void {
    if (this.auth.isAdmin()) {
      this.api.invoices().subscribe((data) => this.invoices.set(data));
      this.api.memberships().subscribe((data) => this.memberships.set(data));
      this.api.members().subscribe((data) => this.members.set(data));
      this.api.payments().subscribe((data) => this.payments.set(data));
      return;
    }

    this.api.myInvoices().subscribe((data) => this.invoices.set(data));
  }

  openDetails(invoice: any): void {
    if (!this.isAdmin()) return;
    this.selectedInvoice.set(invoice);
    this.showDetailsModal.set(true);
  }

  closeDetails(): void {
    this.showDetailsModal.set(false);
    this.selectedInvoice.set(null);
  }

  statusClass(status: string): string {
    if (status === 'PAID' || status === 'ACTIVE') return 'status status--ok';
    if (status === 'PENDING' || status === 'PAUSED') return 'status status--warn';
    if (status === 'OVERDUE' || status === 'CANCELLED' || status === 'INACTIVE') return 'status status--error';
    return 'status status--info';
  }
}
