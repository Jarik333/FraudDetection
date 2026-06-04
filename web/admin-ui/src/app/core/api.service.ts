import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface DashboardStats {
  last24h: {
    total: number;
    approve: number;
    review: number;
    block: number;
    avgLatencyMs: number;
  };
  hourly: Array<{
    hour: string;
    totalCount: number;
    approveCount: number;
    reviewCount: number;
    blockCount: number;
    avgLatencyMs: number;
  }>;
}

export interface ScreeningItem {
  screeningId: string;
  paymentId: string;
  amount: number;
  currency: string;
  outcome: string;
  riskScore: number;
  reasonCodes: string[];
  latencyMs: number;
  completedAt: string;
}

export interface ScreeningsPage {
  total: number;
  page: number;
  pageSize: number;
  items: ScreeningItem[];
}

export interface ServiceHealth {
  name: string;
  url: string;
  healthy: boolean;
}

export interface TestPaymentParty {
  customerId: string;
  accountId: string | null;
  country: string;
}

export interface TestPaymentRequest {
  idempotencyKey: string;
  paymentId: string;
  amount: number;
  currency: string;
  payer: TestPaymentParty;
  payee: TestPaymentParty;
  channel: string;
  occurredAt: string;
}

export interface ScreeningResult {
  screeningId: string;
  status: string;
  outcome: string | null;
  riskScore: number | null;
  reasonCodes: string[];
}

export interface TestPaymentSubmitResult {
  success: boolean;
  statusCode: number;
  error: string | null;
  screening: ScreeningResult | null;
  rawBody: string;
}

export interface TestPaymentPreset {
  id: string;
  name: string;
  description: string;
  request: TestPaymentRequest;
}

export interface TestPaymentPresetRunResult {
  presetId: string;
  presetName: string;
  result: TestPaymentSubmitResult;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  getDashboard() {
    return this.http.get<DashboardStats>('/api/dashboard');
  }

  getScreenings(page = 1, pageSize = 20, paymentId?: string, outcome?: string) {
    const params: Record<string, string> = {
      page: String(page),
      pageSize: String(pageSize),
    };
    if (paymentId) params['paymentId'] = paymentId;
    if (outcome) params['outcome'] = outcome;
    return this.http.get<ScreeningsPage>('/api/screenings', { params });
  }

  getServicesHealth() {
    return this.http.get<ServiceHealth[]>('/api/services/health');
  }

  getTestPaymentPresets() {
    return this.http.get<TestPaymentPreset[]>('/api/test-payments/presets');
  }

  submitTestPayment(request: TestPaymentRequest) {
    return this.http.post<TestPaymentSubmitResult>('/api/test-payments', request);
  }

  submitTestPaymentFromPreset(presetId: string) {
    return this.http.post<TestPaymentPresetRunResult>(`/api/test-payments/from-preset/${presetId}`, {});
  }
}
