import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-payment-modal',
  imports: [ReactiveFormsModule],
  templateUrl: './payment-modal.component.html',
  styleUrl: './payment-modal.component.scss',
})
export class PaymentModalComponent {
  @Input() open = false;
  @Input() planName = '';
  @Input() amount = 0;

  @Output() closed = new EventEmitter<void>();
  @Output() paid = new EventEmitter<'PIX' | 'CARD'>();
  @Output() pixGenerated = new EventEmitter<void>();

  private readonly fb = new FormBuilder();

  activeTab = signal<'CARD' | 'PIX'>('CARD');
  pixCode = signal('');
  paidMessage = signal('');
  cardError = signal('');
  pixError = signal('');

  cardForm = this.fb.group({
    holder: ['', Validators.required],
    number: ['', Validators.required],
    expiry: ['', Validators.required],
    cvv: ['', Validators.required],
  });

  close(): void {
    this.closed.emit();
  }

  setTab(tab: 'CARD' | 'PIX'): void {
    this.activeTab.set(tab);
    this.paidMessage.set('');
    this.cardError.set('');
    this.pixError.set('');
  }

  onCardNumberInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const digits = input.value.replace(/\D/g, '').slice(0, 16);
    const formatted = digits.replace(/(.{4})/g, '$1 ').trim();
    this.cardForm.patchValue({ number: formatted });
  }

  onExpiryInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const digits = input.value.replace(/\D/g, '').slice(0, 4);
    const formatted = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
    this.cardForm.patchValue({ expiry: formatted });
  }

  onCvvInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const digits = input.value.replace(/\D/g, '').slice(0, 4);
    this.cardForm.patchValue({ cvv: digits });
  }

  generatePix(): void {
    const random = Math.random().toString(36).slice(2).toUpperCase();
    const time = Date.now().toString(36).toUpperCase();
    this.pixCode.set(`000201PIX${time}${random}ELTONFIT`);
    this.paidMessage.set('');
    this.pixError.set('');
    this.pixGenerated.emit();
  }

  qrUrl(): string {
    if (!this.pixCode()) return '';
    return `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(this.pixCode())}`;
  }

  copyPixAndConfirm(): void {
    if (!this.pixCode()) {
      this.pixError.set('Gere o PIX antes de confirmar o pagamento.');
      return;
    }
    navigator.clipboard?.writeText(this.pixCode());
    this.paidMessage.set('Pagamento concluído.');
    this.paid.emit('PIX');
  }

  confirmCard(): void {
    this.cardError.set('');

    if (this.cardForm.invalid) {
      this.cardForm.markAllAsTouched();
      this.cardError.set('Preencha todos os dados do cartão.');
      return;
    }

    const numberDigits = (this.cardForm.value.number || '').replace(/\D/g, '');
    const expiry = this.cardForm.value.expiry || '';
    const cvvDigits = (this.cardForm.value.cvv || '').replace(/\D/g, '');

    if (numberDigits.length !== 16) {
      this.cardError.set('Número do cartão deve ter 16 dígitos.');
      return;
    }

    const expiryOk = /^(0[1-9]|1[0-2])\/(\d{2})$/.test(expiry);
    if (!expiryOk) {
      this.cardError.set('Validade deve estar no formato MM/AA.');
      return;
    }

    if (cvvDigits.length < 3 || cvvDigits.length > 4) {
      this.cardError.set('CVV deve ter 3 ou 4 dígitos.');
      return;
    }

    this.paidMessage.set('Pagamento concluído.');
    this.paid.emit('CARD');
  }
}
