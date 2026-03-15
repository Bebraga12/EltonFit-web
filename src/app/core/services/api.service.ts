import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  InvoiceRequest,
  InvoiceResponse,
  MemberQuickRequest,
  MemberResponse,
  MembershipPlanRequest,
  MembershipPlanResponse,
  MembershipRequest,
  MembershipResponse,
  PaymentRequest,
  PaymentResponse,
  AdminDashboardSummary,
} from '../models/models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly api = 'http://localhost:8080/api';

  members(): Observable<MemberResponse[]> {
    return this.http.get<MemberResponse[]>(`${this.api}/members`);
  }

  createMemberWithoutLogin(payload: MemberQuickRequest): Observable<MemberResponse> {
    return this.http.post<MemberResponse>(`${this.api}/members/quick`, payload);
  }

  plans(): Observable<MembershipPlanResponse[]> {
    return this.http.get<MembershipPlanResponse[]>(`${this.api}/membership-plans`);
  }

  createPlan(payload: MembershipPlanRequest): Observable<MembershipPlanResponse> {
    return this.http.post<MembershipPlanResponse>(`${this.api}/membership-plans`, payload);
  }

  updatePlan(id: string, payload: MembershipPlanRequest): Observable<MembershipPlanResponse> {
    return this.http.put<MembershipPlanResponse>(`${this.api}/membership-plans/${id}`, payload);
  }

  memberships(): Observable<MembershipResponse[]> {
    return this.http.get<MembershipResponse[]>(`${this.api}/memberships`);
  }

  myMemberships(): Observable<MembershipResponse[]> {
    return this.http.get<MembershipResponse[]>(`${this.api}/memberships/me`);
  }

  changeMyPlan(planId: string): Observable<MembershipResponse> {
    return this.http.put<MembershipResponse>(`${this.api}/memberships/me/plan/${planId}`, {});
  }

  cancelMyMembership(): Observable<MembershipResponse> {
    return this.http.put<MembershipResponse>(`${this.api}/memberships/me/cancel`, {});
  }

  createMembership(payload: MembershipRequest): Observable<MembershipResponse> {
    return this.http.post<MembershipResponse>(`${this.api}/memberships`, payload);
  }

  invoices(): Observable<InvoiceResponse[]> {
    return this.http.get<InvoiceResponse[]>(`${this.api}/invoices`);
  }

  myInvoices(): Observable<InvoiceResponse[]> {
    return this.http.get<InvoiceResponse[]>(`${this.api}/invoices/me`);
  }

  createInvoice(payload: InvoiceRequest): Observable<InvoiceResponse> {
    return this.http.post<InvoiceResponse>(`${this.api}/invoices`, payload);
  }

  pay(payload: PaymentRequest): Observable<unknown> {
    return this.http.post(`${this.api}/payments`, payload);
  }

  payments(): Observable<PaymentResponse[]> {
    return this.http.get<PaymentResponse[]>(`${this.api}/payments`);
  }

  adminDashboardSummary(): Observable<AdminDashboardSummary> {
    return this.http.get<AdminDashboardSummary>(`${this.api}/dashboard/admin-summary`);
  }
}
