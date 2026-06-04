import { Component, OnInit, inject } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { ApiService, ServiceHealth } from '../../core/api.service';
import { PageHeaderComponent } from '../../shared/page-header.component';

@Component({
  selector: 'app-health',
  standalone: true,
  imports: [MatTableModule, MatIconModule, PageHeaderComponent],
  template: `
    <app-page-header
      title="Состояние сервисов"
      subtitle="Проверка доступности микросервисов платформы screening."
    />

    <div class="data-panel">
      <table mat-table [dataSource]="services">
        <ng-container matColumnDef="name">
          <th mat-header-cell *matHeaderCellDef>Сервис</th>
          <td mat-cell *matCellDef="let s">{{ serviceLabel(s.name) }}</td>
        </ng-container>
        <ng-container matColumnDef="url">
          <th mat-header-cell *matHeaderCellDef>URL</th>
          <td mat-cell *matCellDef="let s"><code>{{ s.url }}</code></td>
        </ng-container>
        <ng-container matColumnDef="healthy">
          <th mat-header-cell *matHeaderCellDef>Статус</th>
          <td mat-cell *matCellDef="let s">
            <span class="status-pill" [class.ok]="s.healthy" [class.fail]="!s.healthy">
              <mat-icon>{{ s.healthy ? 'check_circle' : 'error' }}</mat-icon>
              {{ s.healthy ? 'Работает' : 'Недоступен' }}
            </span>
          </td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="columns"></tr>
        <tr mat-row *matRowDef="let row; columns: columns"></tr>
      </table>
    </div>
  `,
  styles: `
    table { width: 100%; }
    code { font-size: 0.8rem; color: var(--text-secondary); }
    .status-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.25rem 0.65rem;
      border-radius: 999px;
      font-size: 0.85rem;
      font-weight: 500;
    }
    .status-pill mat-icon { font-size: 18px; width: 18px; height: 18px; }
    .status-pill.ok { background: #dcfce7; color: #166534; }
    .status-pill.fail { background: #fee2e2; color: #991b1b; }
  `,
})
export class HealthComponent implements OnInit {
  private readonly api = inject(ApiService);
  services: ServiceHealth[] = [];
  columns = ['name', 'url', 'healthy'];

  private readonly labels: Record<string, string> = {
    'screening-api': 'Screening API',
    'screening-orchestrator': 'Orchestrator',
    'decision-service': 'Decision Service',
    'audit-projection': 'Audit Projection',
    'admin-bff': 'Admin BFF',
  };

  ngOnInit(): void {
    this.api.getServicesHealth().subscribe((s) => (this.services = s));
  }

  serviceLabel(name: string): string {
    return this.labels[name] ?? name;
  }
}
