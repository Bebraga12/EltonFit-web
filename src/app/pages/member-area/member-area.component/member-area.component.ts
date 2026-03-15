import { Component, computed, inject, signal } from '@angular/core';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-member-area',
  templateUrl: './member-area.component.html',
  styleUrl: './member-area.component.scss',
})
export class MemberAreaComponent {
  private readonly api = inject(ApiService);

  memberships = signal<any[]>([]);
  invoices = signal<any[]>([]);

  currentPlan = computed(() => {
    const active = this.memberships().find((m) => m.status === 'ACTIVE');
    return active ?? null;
  });

  openCount = computed(() => this.invoices().filter((i) => i.status !== 'PAID').length);
  paidCount = computed(() => this.invoices().filter((i) => i.status === 'PAID').length);

  ngOnInit(): void {
    this.api.myMemberships().subscribe((data) => this.memberships.set(data));
    this.api.myInvoices().subscribe((data) => this.invoices.set(data));
  }
}
