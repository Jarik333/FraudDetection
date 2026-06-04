import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { ApiService, DashboardStats } from '../../core/api.service';
import { ScreeningHubService } from '../../core/screening-hub.service';
import { PageHeaderComponent } from '../../shared/page-header.component';
import { StatCardComponent } from '../../shared/stat-card.component';
import { OutcomeBadgeComponent } from '../../shared/outcome-badge.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatIconModule,
    PageHeaderComponent,
    StatCardComponent,
    OutcomeBadgeComponent,
  ],
  template: `
    <app-page-header
      title="Обзор"
      subtitle="Статистика проверок за последние 24 часа и лента завершённых screening в реальном времени."
    />

    @if (stats) {
      <div class="stats-grid">
        <app-stat-card label="Всего проверок" [value]="stats.last24h.total" icon="analytics" tone="neutral" />
        <app-stat-card label="Одобрено" [value]="stats.last24h.approve" icon="check_circle" tone="approve" />
        <app-stat-card label="На проверке" [value]="stats.last24h.review" icon="schedule" tone="review" />
        <app-stat-card label="Заблокировано" [value]="stats.last24h.block" icon="block" tone="block" />
        <app-stat-card
          label="Средняя задержка"
          [value]="(stats.last24h.avgLatencyMs | number:'1.0-0') + ' мс'"
          icon="speed"
          tone="neutral"
        />
      </div>
    } @else {
      <div class="empty-state">Загрузка метрик…</div>
    }

    <section class="live-section">
      <div class="section-head">
        <h2>
          <mat-icon>bolt</mat-icon>
          Лента в реальном времени
        </h2>
        <span class="live-dot" [class.connected]="hubConnected">SignalR</span>
      </div>

      <div class="data-panel">
        @if (hub.events().length === 0) {
          <div class="empty-state">Ожидание событий… Отправьте тестовый платёж.</div>
        } @else {
          <table mat-table [dataSource]="hub.events()">
            <ng-container matColumnDef="paymentId">
              <th mat-header-cell *matHeaderCellDef>Платёж</th>
              <td mat-cell *matCellDef="let r"><code>{{ r.paymentId }}</code></td>
            </ng-container>
            <ng-container matColumnDef="outcome">
              <th mat-header-cell *matHeaderCellDef>Решение</th>
              <td mat-cell *matCellDef="let r"><app-outcome-badge [outcome]="r.outcome" /></td>
            </ng-container>
            <ng-container matColumnDef="riskScore">
              <th mat-header-cell *matHeaderCellDef>Риск</th>
              <td mat-cell *matCellDef="let r">{{ r.riskScore }}</td>
            </ng-container>
            <ng-container matColumnDef="latencyMs">
              <th mat-header-cell *matHeaderCellDef>Задержка</th>
              <td mat-cell *matCellDef="let r">{{ r.latencyMs }} мс</td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="liveColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: liveColumns"></tr>
          </table>
        }
      </div>
    </section>
  `,
  styles: `
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 1rem;
      margin-bottom: 2rem;
    }
    .live-section h2 {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin: 0;
      font-size: 1.15rem;
      font-weight: 600;
    }
    .section-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }
    .live-dot {
      font-size: 0.75rem;
      padding: 0.25rem 0.6rem;
      border-radius: 999px;
      background: #f1f5f9;
      color: var(--text-muted);
    }
    .live-dot.connected {
      background: #dcfce7;
      color: #166534;
    }
    .live-dot.connected::before {
      content: '● ';
    }
    table { width: 100%; }
    code { font-size: 0.85rem; background: #f1f5f9; padding: 0.15rem 0.4rem; border-radius: 4px; }
  `,
})
export class DashboardComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly hub = inject(ScreeningHubService);
  stats?: DashboardStats;
  hubConnected = false;
  liveColumns = ['paymentId', 'outcome', 'riskScore', 'latencyMs'];

  ngOnInit(): void {
    this.api.getDashboard().subscribe((s) => (this.stats = s));
    void this.hub.connect().then(() => (this.hubConnected = true));
  }
}
