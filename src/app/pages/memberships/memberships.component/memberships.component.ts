import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-memberships',
  imports: [ReactiveFormsModule],
  templateUrl: './memberships.component.html',
  styleUrl: '../../shared.page.scss',
})
export class MembershipsComponent {
  private readonly api = inject(ApiService);
  private readonly fb = inject(FormBuilder);

  members = signal<any[]>([]);
  plans = signal<any[]>([]);
  memberships = signal<any[]>([]);
  error = '';

  quickMemberForm = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    birthDate: ['', Validators.required],
    status: ['ACTIVE', Validators.required],
  });

  form = this.fb.group({
    memberId: ['', Validators.required],
    planId: ['', Validators.required],
    startDate: [new Date().toISOString().slice(0, 10), Validators.required],
    hasEndDate: [false],
    endDate: [''],
    status: ['ACTIVE', Validators.required],
  });

  ngOnInit(): void {
    this.api.members().subscribe((m) => this.members.set(m));
    this.api.plans().subscribe((p) => this.plans.set(p));
    this.load();
  }

  load(): void {
    this.api.memberships().subscribe((data) => this.memberships.set(data));
  }

  onToggleEndDate(checked: boolean): void {
    if (!checked) {
      this.form.patchValue({ endDate: '' });
    }
  }

  createQuickMember(): void {
    if (this.quickMemberForm.invalid) return;

    this.error = '';
    const payload = this.quickMemberForm.getRawValue() as any;

    this.api.createMemberWithoutLogin(payload).subscribe({
      next: (member) => {
        this.members.set([member, ...this.members()]);
        this.form.patchValue({ memberId: member.id });
        this.quickMemberForm.reset({ status: 'ACTIVE' });
      },
      error: (e) => {
        this.error = e?.error?.message || 'Erro ao cadastrar usuário sem login';
      }
    });
  }

  submit(): void {
    this.error = '';
    if (this.form.invalid) return;

    const raw = this.form.getRawValue() as any;

    if (raw.hasEndDate && !raw.endDate) {
      this.error = 'Informe a data de fim da matrícula.';
      return;
    }

    if (raw.hasEndDate && raw.endDate < raw.startDate) {
      this.error = 'A data de fim não pode ser antes da data de início.';
      return;
    }

    const payload = {
      memberId: raw.memberId,
      planId: String(raw.planId),
      startDate: raw.startDate,
      endDate: raw.hasEndDate ? raw.endDate : null,
      status: raw.status,
    };

    this.api.createMembership(payload).subscribe(() => this.load());
  }

  memberName(memberId: string): string {
    return this.members().find((m) => m.id === memberId)?.name ?? memberId;
  }

  planName(planId: string): string {
    return this.plans().find((p) => p.id === planId)?.name ?? String(planId);
  }

  planType(planId: string): string {
    const p = this.plans().find((x) => x.id === planId);
    if (!p?.planType) return '-';
    return p.planType === 'ACADEMIA' ? 'Academia' : 'Externo';
  }

  selectedPlanTypeLabel(): string {
    const selectedPlanId = Number(this.form.value.planId);
    if (!selectedPlanId) return '';

    const plan = this.plans().find((p) => p.id === selectedPlanId);
    if (!plan?.planType) return '';

    return plan.planType === 'ACADEMIA' ? 'Plano da academia' : 'Plano de fora da academia';
  }

  statusClass(status: string): string {
    if (status === 'PAID' || status === 'ACTIVE') return 'status status--ok';
    if (status === 'PENDING' || status === 'PAUSED') return 'status status--warn';
    if (status === 'OVERDUE' || status === 'CANCELLED' || status === 'INACTIVE') return 'status status--error';
    return 'status status--info';
  }
}
