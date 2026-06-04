import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import {
  ApiService,
  TestPaymentPreset,
  TestPaymentRequest,
  TestPaymentSubmitResult,
} from '../../core/api.service';
import { PageHeaderComponent } from '../../shared/page-header.component';
import { OutcomeBadgeComponent } from '../../shared/outcome-badge.component';
import { formatOutcome, formatReasons, formatStatus, outcomeTone } from '../../core/locale.util';

@Component({
  selector: 'app-test-payment',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatIconModule,
    PageHeaderComponent,
    OutcomeBadgeComponent,
  ],
  template: `
    <app-page-header
      title="Тестовый платёж"
      subtitle="Отправка запроса в screening pipeline — тот же поток, что и от payment gateway."
    />

    <section class="presets-block">
      <h2>Быстрые сценарии</h2>
      <div class="preset-grid">
        @for (p of presets(); track p.id) {
          <button
            type="button"
            class="preset-card"
            [disabled]="loading()"
            (click)="runPreset(p.id)"
            [title]="p.description"
          >
            <h3>{{ p.name }}</h3>
            <p>{{ p.description }}</p>
          </button>
        }
      </div>
    </section>

    <div class="layout-two-col">
      <mat-card class="form-card">
        <mat-card-header>
          <mat-card-title>Свой платёж</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="submit()" class="fd-form">
            <section class="fd-section">
              <h3 class="fd-section-title">Данные платежа</h3>
              <div class="fd-input-action">
                <mat-form-field>
                  <mat-label>Ключ идемпотентности</mat-label>
                  <input matInput formControlName="idempotencyKey" />
                </mat-form-field>
                <button
                  type="button"
                  class="fd-side-btn"
                  mat-icon-button
                  (click)="regenerateIds()"
                  aria-label="Обновить идентификаторы"
                >
                  <mat-icon>refresh</mat-icon>
                </button>
              </div>
              <div class="fd-row-2">
                <mat-form-field>
                  <mat-label>ID платежа</mat-label>
                  <input matInput formControlName="paymentId" />
                </mat-form-field>
                <mat-form-field>
                  <mat-label>Канал</mat-label>
                  <mat-select formControlName="channel">
                    <mat-option value="wire">Банковский перевод</mat-option>
                    <mat-option value="ach">ACH</mat-option>
                    <mat-option value="card">Карта</mat-option>
                    <mat-option value="sepa">SEPA</mat-option>
                  </mat-select>
                </mat-form-field>
                <mat-form-field>
                  <mat-label>Сумма</mat-label>
                  <input matInput type="number" formControlName="amount" />
                </mat-form-field>
                <mat-form-field>
                  <mat-label>Валюта</mat-label>
                  <input matInput formControlName="currency" />
                </mat-form-field>
              </div>
            </section>

            <section class="fd-section">
              <h3 class="fd-section-title">Участники</h3>
              <div class="fd-row-2">
                <div class="fd-party-box">
                  <h4 class="fd-party-label">Отправитель</h4>
                  <mat-form-field>
                    <mat-label>ID клиента</mat-label>
                    <input matInput formControlName="payerCustomerId" />
                  </mat-form-field>
                  <mat-form-field>
                    <mat-label>ID счёта</mat-label>
                    <input matInput formControlName="payerAccountId" />
                  </mat-form-field>
                  <mat-form-field>
                    <mat-label>Страна (ISO)</mat-label>
                    <input matInput formControlName="payerCountry" maxlength="2" />
                  </mat-form-field>
                </div>
                <div class="fd-party-box">
                  <h4 class="fd-party-label">Получатель</h4>
                  <mat-form-field>
                    <mat-label>ID клиента</mat-label>
                    <input matInput formControlName="payeeCustomerId" />
                  </mat-form-field>
                  <mat-form-field>
                    <mat-label>ID счёта</mat-label>
                    <input matInput formControlName="payeeAccountId" />
                  </mat-form-field>
                  <mat-form-field>
                    <mat-label>Страна (ISO)</mat-label>
                    <input matInput formControlName="payeeCountry" maxlength="2" />
                  </mat-form-field>
                </div>
              </div>
            </section>

            <div class="form-actions">
              <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid || loading()">
                @if (loading()) {
                  <mat-spinner diameter="20" />
                } @else {
                  <mat-icon>play_arrow</mat-icon>
                }
                Запустить проверку
              </button>
              <button mat-stroked-button type="button" (click)="fillSample()" [disabled]="!presets().length">
                Заполнить пример
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>

      @if (lastResult(); as result) {
        <mat-card class="result-card" [class]="outcomeClass(result)">
          <mat-card-header>
            <mat-card-title>Результат</mat-card-title>
            @if (result.screening) {
              <app-outcome-badge [outcome]="result.screening.outcome" />
            }
          </mat-card-header>
          <mat-card-content>
            @if (result.success && result.screening; as s) {
              <dl class="result-dl">
                <dt>Screening ID</dt>
                <dd><code>{{ s.screeningId }}</code></dd>
                <dt>Статус</dt>
                <dd>{{ formatStatus(s.status) }}</dd>
                <dt>Риск-балл</dt>
                <dd>{{ s.riskScore ?? '—' }}</dd>
                <dt>Причины</dt>
                <dd>{{ formatReasons(s.reasonCodes) }}</dd>
              </dl>
            }
            @if (result.error) {
              <p class="error-text">{{ result.error }}</p>
            }
            <details class="raw">
              <summary>Ответ API (JSON)</summary>
              <pre>{{ result.rawBody }}</pre>
            </details>
          </mat-card-content>
        </mat-card>
      } @else {
        <mat-card class="result-placeholder">
          <mat-icon>info</mat-icon>
          <p>Здесь появится решение после запуска сценария или формы.</p>
        </mat-card>
      }
    </div>
  `,
  styles: `
    .presets-block h2 {
      margin: 0 0 1rem;
      font-size: 1.1rem;
      font-weight: 600;
    }
    .preset-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 0.75rem;
      margin-bottom: 2rem;
    }
    .layout-two-col {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(280px, 340px);
      gap: 1.75rem;
      align-items: start;
    }
    @media (max-width: 1100px) {
      .layout-two-col { grid-template-columns: 1fr; }
    }
    .form-card, .result-card, .result-placeholder {
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-sm);
      overflow: visible;
    }
    .result-card mat-card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .result-card.approve { border-top: 4px solid #22c55e; }
    .result-card.review { border-top: 4px solid #f97316; }
    .result-card.block { border-top: 4px solid #ef4444; }
    .result-card.error { border-top: 4px solid #ef4444; }
    .result-dl {
      display: grid;
      grid-template-columns: auto 1fr;
      gap: 0.5rem 1rem;
      margin: 0;
    }
    .result-dl dt { color: var(--text-muted); font-size: 0.85rem; }
    .result-dl dd { margin: 0; font-weight: 500; }
    .error-text { color: #b91c1c; }
    .raw summary { cursor: pointer; color: var(--text-secondary); font-size: 0.85rem; }
    pre {
      font-size: 11px;
      overflow: auto;
      max-height: 180px;
      background: #f8fafc;
      padding: 0.75rem;
      border-radius: 8px;
      margin-top: 0.5rem;
    }
    .result-placeholder {
      padding: 2rem;
      text-align: center;
      color: var(--text-secondary);
      min-height: 200px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
    }
    .result-placeholder mat-icon {
      font-size: 40px;
      width: 40px;
      height: 40px;
      opacity: 0.4;
    }
    code { font-size: 0.8rem; word-break: break-all; }
    mat-spinner { display: inline-block; vertical-align: middle; }
  `,
})
export class TestPaymentComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly fb = inject(FormBuilder);
  private readonly snack = inject(MatSnackBar);

  presets = signal<TestPaymentPreset[]>([]);
  loading = signal(false);
  lastResult = signal<TestPaymentSubmitResult | null>(null);

  readonly formatStatus = formatStatus;
  readonly formatReasons = formatReasons;

  form = this.fb.group({
    idempotencyKey: ['', Validators.required],
    paymentId: ['', Validators.required],
    amount: [1000, [Validators.required, Validators.min(0.01)]],
    currency: ['USD', Validators.required],
    channel: ['wire', Validators.required],
    payerCustomerId: ['', Validators.required],
    payerAccountId: [''],
    payerCountry: ['US', [Validators.required, Validators.minLength(2), Validators.maxLength(2)]],
    payeeCustomerId: ['', Validators.required],
    payeeAccountId: [''],
    payeeCountry: ['US', [Validators.required, Validators.minLength(2), Validators.maxLength(2)]],
  });

  ngOnInit(): void {
    this.api.getTestPaymentPresets().subscribe({
      next: (p) => {
        this.presets.set(p);
        this.regenerateIds();
      },
      error: () => this.snack.open('Не удалось загрузить сценарии', 'Закрыть', { duration: 3000 }),
    });
  }

  regenerateIds(): void {
    const suffix = crypto.randomUUID().slice(0, 8);
    this.form.patchValue({
      idempotencyKey: `test-${suffix}`,
      paymentId: `pay-test-${suffix}`,
      payerCustomerId: `payer-${suffix}`,
      payeeCustomerId: `payee-${suffix}`,
      payerAccountId: `acc-p-${suffix}`,
      payeeAccountId: `acc-r-${suffix}`,
    });
  }

  fillSample(): void {
    const first = this.presets()[0];
    if (first) this.fillForm(first);
  }

  fillForm(preset: TestPaymentPreset): void {
    const r = preset.request;
    this.form.patchValue({
      idempotencyKey: r.idempotencyKey,
      paymentId: r.paymentId,
      amount: r.amount,
      currency: r.currency,
      channel: r.channel,
      payerCustomerId: r.payer.customerId,
      payerAccountId: r.payer.accountId ?? '',
      payerCountry: r.payer.country,
      payeeCustomerId: r.payee.customerId,
      payeeAccountId: r.payee.accountId ?? '',
      payeeCountry: r.payee.country,
    });
  }

  runPreset(presetId: string): void {
    this.loading.set(true);
    this.lastResult.set(null);
    this.api.submitTestPaymentFromPreset(presetId).subscribe({
      next: (res) => {
        this.lastResult.set(res.result);
        this.regenerateIds();
        const label = formatOutcome(res.result.screening?.outcome ?? res.result.screening?.status);
        this.snack.open(`${res.presetName}: ${label}`, 'OK', { duration: 4000 });
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.snack.open(err?.error?.error ?? 'Ошибка сценария', 'Закрыть', { duration: 5000 });
      },
    });
  }

  submit(): void {
    if (this.form.invalid) return;
    const v = this.form.getRawValue();
    const body: TestPaymentRequest = {
      idempotencyKey: v.idempotencyKey!,
      paymentId: v.paymentId!,
      amount: Number(v.amount),
      currency: v.currency!,
      channel: v.channel!,
      payer: {
        customerId: v.payerCustomerId!,
        accountId: v.payerAccountId || null,
        country: v.payerCountry!.toUpperCase(),
      },
      payee: {
        customerId: v.payeeCustomerId!,
        accountId: v.payeeAccountId || null,
        country: v.payeeCountry!.toUpperCase(),
      },
      occurredAt: new Date().toISOString(),
    };

    this.loading.set(true);
    this.lastResult.set(null);
    this.api.submitTestPayment(body).subscribe({
      next: (res) => {
        this.lastResult.set(res);
        this.regenerateIds();
        this.loading.set(false);
      },
      error: (err) => {
        this.lastResult.set(err.error ?? { success: false, statusCode: 0, error: 'Ошибка запроса', rawBody: '' });
        this.loading.set(false);
      },
    });
  }

  outcomeClass(result: TestPaymentSubmitResult): string {
    if (!result.success) return 'error';
    return outcomeTone(result.screening?.outcome);
  }
}
