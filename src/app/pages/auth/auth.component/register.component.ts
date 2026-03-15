import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './auth.shared.scss',
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  message = '';

  form = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(6)]],
    birthDate: ['', Validators.required],
    status: ['ACTIVE', Validators.required],
  });

  submit(): void {
    if (this.form.invalid) return;
    this.auth.register(this.form.getRawValue() as any).subscribe({
      next: () => {
        this.message = 'Cadastro realizado. Faça login.';
        setTimeout(() => this.router.navigate(['/login']), 900);
      },
      error: (e) => (this.message = e?.error?.message || 'Erro no cadastro'),
    });
  }
}
