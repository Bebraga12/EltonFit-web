import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-plans',
  imports: [ReactiveFormsModule],
  templateUrl: './plans.component.html',
  styleUrl: '../../shared.page.scss',
})
export class PlansComponent {
  private readonly api = inject(ApiService);
  private readonly fb = inject(FormBuilder);

  readonly billingCycleLabel: Record<string, string> = {
    DAILY: 'Diário',
    WEEKLY: 'Semanal',
    MONTHLY: 'Mensal',
    YEARLY: 'Anual',
  };

  plans = signal<any[]>([]);
  error = '';

  readonly planTypeLabel: Record<string, string> = {
    ACADEMIA: 'Academia',
    EXTERNO: 'Fora da academia',
  };

  form = this.fb.group({
    name: ['', Validators.required],
    description: [''],
    price: ['', Validators.required],
    billingCycle: ['MONTHLY', Validators.required],
    active: [true, Validators.required],
    planType: ['ACADEMIA', Validators.required],
  });

  ngOnInit(): void { this.load(); }

  load(): void {
    this.error = '';
    this.api.plans().subscribe({
      next: (data) => {
        const sorted = [...(data || [])].sort((a, b) => String(a.name).localeCompare(String(b.name)));
        this.plans.set(sorted);
      },
      error: (e) => {
        this.error = e?.error?.message || 'Erro ao carregar planos';
      }
    });
  }

  submit(): void {
    if (this.form.invalid) return;

    this.error = '';
    const raw = this.form.getRawValue() as any;
    const payload = {
      ...raw,
      price: Number(raw.price),
    };

    this.api.createPlan(payload).subscribe({
      next: () => {
        this.form.reset({ billingCycle: 'MONTHLY', active: true, price: '', description: '', name: '', planType: 'ACADEMIA' });
        this.load();
      },
      error: (e) => {
        this.error = e?.error?.message || 'Erro ao salvar plano';
      }
    });
  }

  toggleActive(plan: any, checked: boolean): void {
    const previous = plan.active;

    // update local imediato para evitar sensação de trocar linha errada após reload
    this.plans.set(this.plans().map((p) => p.id === plan.id ? { ...p, active: checked } : p));

    const payload = {
      name: plan.name,
      description: plan.description,
      price: Number(plan.price),
      billingCycle: plan.billingCycle,
      active: checked,
      planType: plan.planType,
    };

    this.api.updatePlan(plan.id, payload).subscribe({
      next: () => {},
      error: (e) => {
        this.error = e?.error?.message || 'Erro ao atualizar status do plano';
        this.plans.set(this.plans().map((p) => p.id === plan.id ? { ...p, active: previous } : p));
      }
    });
  }

  activeStatusClass(active: boolean): string {
    return active ? 'status status--ok' : 'status status--error';
  }
}
