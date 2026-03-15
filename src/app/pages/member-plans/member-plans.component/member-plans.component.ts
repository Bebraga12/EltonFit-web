import { Component, inject, signal } from '@angular/core';
import { ApiService } from '../../../core/services/api.service';
import { PaymentModalComponent } from '../../../components/payment-modal/payment-modal.component/payment-modal.component';

@Component({
  selector: 'app-member-plans',
  imports: [PaymentModalComponent],
  templateUrl: './member-plans.component.html',
  styleUrl: './member-plans.component.scss',
})
export class MemberPlansComponent {
  private readonly api = inject(ApiService);
  plans = signal<any[]>([]);
  message = signal('');
  error = signal('');

  currentPlanId = signal<string | null>(null);
  currentMembershipId = signal<string | null>(null);
  selectedPlan = signal<any | null>(null);
  showPaymentModal = signal(false);
  toast = signal('');
  pendingInvoiceId = signal<string | null>(null);
  pendingInvoiceCreated = signal(false);

  cycleLabel: Record<string, string> = {
    DAILY: 'Diário',
    WEEKLY: 'Semanal',
    MONTHLY: 'Mensal',
    YEARLY: 'Anual',
  };

  private savePendingPlan(invoiceId: string, planId: string): void {
    const raw = localStorage.getItem('pending-plan-by-invoice');
    const map = raw ? JSON.parse(raw) : {};
    map[String(invoiceId)] = planId;
    localStorage.setItem('pending-plan-by-invoice', JSON.stringify(map));
  }

  ngOnInit(): void {
    this.loadPlans();
    this.loadMyCurrentPlan();
  }

  private loadPlans(): void {
    this.error.set('');
    this.api.plans().subscribe({
      next: (data) => this.plans.set(data || []),
      error: (e) => this.error.set(e?.error?.message || 'Erro ao carregar planos'),
    });
  }

  private loadMyCurrentPlan(): void {
    this.api.myMemberships().subscribe({
      next: (data) => {
        const list = data || [];
        const active = list.find((m: any) => m.status === 'ACTIVE');
        const latest = list[0];

        this.currentPlanId.set(active?.planId ?? null);
        // mantém um membershipId de referência para permitir reativação/troca após cancelamento
        this.currentMembershipId.set((active?.id ?? latest?.id) ?? null);
      },
    });
  }

  openPayment(plan: any): void {
    this.message.set('');
    this.error.set('');
    this.selectedPlan.set(plan);
    this.pendingInvoiceId.set(null);
    this.pendingInvoiceCreated.set(false);
    this.showPaymentModal.set(true);
  }

  closePaymentModal(): void {
    this.showPaymentModal.set(false);
    this.selectedPlan.set(null);
  }

  handlePixGenerated(): void {
    const plan = this.selectedPlan();
    const membershipId = this.currentMembershipId();
    if (!plan || !membershipId) {
      this.error.set('Não foi encontrada matrícula para gerar PIX.');
      return;
    }
    if (this.pendingInvoiceCreated()) return;
    const today = new Date().toISOString().slice(0, 10);

    this.api.createInvoice({
      membershipId,
      dueDate: today,
      amount: Number(plan.price),
      status: 'PENDING',
    }).subscribe({
      next: (invoice) => {
        this.pendingInvoiceCreated.set(true);
        this.pendingInvoiceId.set(invoice.id);
        this.savePendingPlan(invoice.id, plan.id);
        this.toast.set('PIX gerado. Fatura em aberto criada.');
        setTimeout(() => this.toast.set(''), 2200);
      },
      error: (e) => this.error.set(e?.error?.message || 'Erro ao gerar fatura PIX'),
    });
  }

  handlePaid(method: 'PIX' | 'CARD'): void {
    const plan = this.selectedPlan();
    const membershipId = this.currentMembershipId();
    if (!plan || !membershipId) {
      this.error.set('Não foi encontrada matrícula para concluir a troca de plano.');
      return;
    }
    this.toast.set('Pagamento concluído');
    setTimeout(() => this.toast.set(''), 2200);

    const today = new Date().toISOString().slice(0, 10);

    const proceedWithPayment = (invoiceId: string) => {
      this.savePendingPlan(invoiceId, plan.id);
      this.api.pay({
        invoiceId,
        paymentDate: today,
        amount: Number(plan.price),
        method,
      }).subscribe({
        next: () => {
          this.api.changeMyPlan(plan.id).subscribe({
            next: () => {
              this.currentPlanId.set(plan.id);
              this.toast.set('Pagamento concluído');
              setTimeout(() => this.toast.set(''), 2200);
              this.closePaymentModal();
            },
            error: (e) => this.error.set(e?.error?.message || 'Erro ao alterar plano'),
          });
        },
        error: (e) => this.error.set(e?.error?.message || 'Erro ao registrar pagamento'),
      });
    };

    if (method === 'PIX' && this.pendingInvoiceId()) {
      proceedWithPayment(this.pendingInvoiceId()!);
      return;
    }

    this.api.createInvoice({
      membershipId,
      dueDate: today,
      amount: Number(plan.price),
      status: 'PENDING',
    }).subscribe({
      next: (invoice) => proceedWithPayment(invoice.id),
      error: (e) => this.error.set(e?.error?.message || 'Erro ao gerar fatura'),
    });
  }

  cancelMembership(): void {
    this.message.set('');
    this.error.set('');
    this.api.cancelMyMembership().subscribe({
      next: () => {
        this.currentPlanId.set(null);
        // mantém membershipId de referência para permitir nova assinatura sem precisar F5
        this.loadMyCurrentPlan();
        this.toast.set('Assinatura cancelada com sucesso');
        setTimeout(() => this.toast.set(''), 2200);
      },
      error: (e) => this.error.set(e?.error?.message || 'Erro ao cancelar assinatura'),
    });
  }

  hasActiveMembership(): boolean {
    return this.currentPlanId() !== null;
  }

  isCurrentPlan(planId: string): boolean {
    return this.currentPlanId() === planId;
  }
}
