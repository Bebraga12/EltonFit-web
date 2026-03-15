export interface LoginRequest {
  email: string;
  password: string;
}

export type MemberRole = 'ADMIN' | 'USER';

export interface LoginResponse {
  token: string;
  tokenType: string;
  email: string;
  role: MemberRole;
}

export interface MemberRequest {
  name: string;
  email: string;
  phone: string;
  password: string;
  birthDate: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface MemberQuickRequest {
  name: string;
  email: string;
  phone: string;
  birthDate: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface MemberResponse {
  id: string;
  name: string;
  email: string;
  phone: string;
  birthDate: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface MembershipPlanRequest {
  name: string;
  description: string;
  price: number;
  billingCycle: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';
  active: boolean;
  planType: 'ACADEMIA' | 'EXTERNO';
}

export interface MembershipPlanResponse extends MembershipPlanRequest {
  id: string;
}

export interface MembershipRequest {
  memberId: string;
  planId: string;
  startDate: string;
  endDate?: string;
  status: 'ACTIVE' | 'CANCELLED' | 'PAUSED';
}

export interface MembershipResponse extends MembershipRequest {
  id: string;
  planName?: string;
  planPrice?: number;
}

export interface InvoiceRequest {
  membershipId: string;
  dueDate: string;
  amount: number;
  status: 'PENDING' | 'PAID' | 'OVERDUE';
}

export interface InvoiceResponse {
  id: string;
  membershipId: string;
  dueDate: string;
  amount: number;
  status: 'PENDING' | 'PAID' | 'OVERDUE';
  paymentId?: string | null;
}

export interface PaymentRequest {
  invoiceId: string;
  paymentDate: string;
  amount: number;
  method: 'CASH' | 'CARD' | 'PIX' | 'TRANSFER';
}

export interface PaymentResponse {
  id: string;
  invoiceId: string;
  paymentDate: string;
  amount: number;
  method: 'CASH' | 'CARD' | 'PIX' | 'TRANSFER';
}

export interface AdminDashboardSummary {
  activeMembers: number;
  activeMemberships: number;
  pendingInvoices: number;
  paidRevenue: number;
  totalInvoices: number;
  adimplencia: number;
}
