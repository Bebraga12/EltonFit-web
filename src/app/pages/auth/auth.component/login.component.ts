import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './auth.shared.scss',
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  error = '';
  showPassword = false;

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error = 'Preencha e-mail válido e senha para entrar.';
      return;
    }
    this.error = '';
    this.auth.login(this.form.getRawValue() as any).subscribe({
      next: (res) => this.router.navigateByUrl(res.role === 'ADMIN' ? '/dashboard' : '/member-area', { replaceUrl: true }),
      error: (e) => {
        this.error = e?.error?.message || e?.message || 'Falha no login';
        console.error('Erro no login:', e);
      },
    });
  }
}
