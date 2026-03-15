import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-payments',
  imports: [ReactiveFormsModule],
  templateUrl: './payments.component.html',
  styleUrl: './payments.component.scss',
})
export class PaymentsComponent {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);

  readonly invoiceId = this.route.snapshot.paramMap.get('invoiceId') || '';
  readonly paid = signal(false);
  readonly error = signal('');
  readonly toast = signal('');

  form = this.fb.group({
    amount: [0, Validators.required],
  });

  ngOnInit(): void {
    const source$ = this.auth.isAdmin() ? this.api.invoices() : this.api.myInvoices();
    source$.subscribe((invoices) => {
      const current = invoices.find((i) => i.id === this.invoiceId);
      if (current) {
        const amount = Number(current.amount);
        this.form.patchValue({ amount });
        this.pixCode = this.generatePixCode(amount);
      }
    });
  }

  pixCode = this.generatePixCode(0);

  private generatePixCode(amount: number): string {
    const random = Math.random().toString(36).slice(2).toUpperCase();
    const time = Date.now().toString(36).toUpperCase();
    return `000201PIX${time}${random}${amount}`;
  }

  qrUrl(): string {
    return `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(this.pixCode || '')}`;
  }

  markAsPaid(): void {
    this.error.set('');
    if (this.form.invalid) return;

    const raw = this.form.getRawValue() as any;
    const payload = {
      invoiceId: this.invoiceId,
      paymentDate: new Date().toISOString().slice(0, 10),
      amount: Number(raw.amount),
      method: 'PIX' as const,
    };

    this.api.pay(payload).subscribe({
      next: () => {
        const raw = localStorage.getItem('pending-plan-by-invoice');
        const map = raw ? JSON.parse(raw) : {};
        const pendingPlanId = map[String(this.invoiceId)];

        const afterSuccess = () => {
          this.paid.set(true);
          this.toast.set('Pagamento concluído');
          delete map[String(this.invoiceId)];
          localStorage.setItem('pending-plan-by-invoice', JSON.stringify(map));
          setTimeout(() => this.router.navigate(['/invoices']), 1100);
        };

        if (pendingPlanId) {
          this.api.changeMyPlan(String(pendingPlanId)).subscribe({
            next: () => afterSuccess(),
            error: (e) => this.error.set(e?.error?.message || 'Pagamento concluído, mas falhou ao trocar o plano'),
          });
          return;
        }

        afterSuccess();
      },
      error: (e) => this.error.set(e?.error?.message || 'Erro ao registrar pagamento'),
    });
  }
}
