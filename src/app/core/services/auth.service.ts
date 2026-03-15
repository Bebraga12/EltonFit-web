import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { LoginRequest, LoginResponse, MemberRequest, MemberRole } from '../models/models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly api = 'http://localhost:8080/api';

  login(payload: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.api}/auth/login`, payload).pipe(
      map((res) => {
        const token = res?.token?.trim?.() ?? '';
        if (!token) {
          throw new Error('Token não retornado no login');
        }
        localStorage.setItem('token', token);
        localStorage.setItem('role', res.role);
        localStorage.setItem('email', res.email);
        return res;
      })
    );
  }

  register(payload: MemberRequest): Observable<unknown> {
    return this.http.post(`${this.api}/members`, payload);
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('email');
  }

  token(): string | null {
    return localStorage.getItem('token');
  }

  role(): MemberRole | null {
    const role = localStorage.getItem('role');
    return role === 'ADMIN' || role === 'USER' ? role : null;
  }

  isAdmin(): boolean {
    return this.role() === 'ADMIN';
  }

  isAuthenticated(): boolean {
    const t = this.token();
    return !!t && t !== 'null' && t !== 'undefined';
  }
}
