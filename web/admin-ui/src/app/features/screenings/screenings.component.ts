import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ApiService, ScreeningItem } from '../../core/api.service';
import { PageHeaderComponent } from '../../shared/page-header.component';
import { OutcomeBadgeComponent } from '../../shared/outcome-badge.component';
import { formatReasons } from '../../core/locale.util';

@Component({
  selector: 'app-screenings',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    PageHeaderComponent,
    OutcomeBadgeComponent,
  ],
  providers: [DatePipe],
  template: `
    <app-page-header
      title="Проверки"
      subtitle="История завершённых screening из read-model. Используйте фильтры для поиска."
    />

    <div class="data-panel fd-toolbar">
      <mat-form-field>
        <mat-label>ID платежа</mat-label>
        <input matInput [(ngModel)]="paymentId" placeholder="pay-..." />
      </mat-form-field>
      <mat-form-field>
        <mat-label>Решение</mat-label>
        <mat-select [(ngModel)]="outcome">
          <mat-option value="">Все</mat-option>
          <mat-option value="Approve">Одобрено</mat-option>
          <mat-option value="Review">На проверке</mat-option>
          <mat-option value="Block">Заблокировано</mat-option>
        </mat-select>
      </mat-form-field>
      <button mat-flat-button color="primary" class="fd-toolbar-btn" (click)="load()">
        <mat-icon>search</mat-icon>
        Найти
      </button>
    </div>

    <div class="data-panel table-wrap">
      @if (items.length === 0) {
        <div class="empty-state">Записей не найдено</div>
      } @else {
        <table mat-table [dataSource]="items">
          <ng-container matColumnDef="paymentId">
            <th mat-header-cell *matHeaderCellDef>Платёж</th>
            <td mat-cell *matCellDef="let r"><code>{{ r.paymentId }}</code></td>
          </ng-container>
          <ng-container matColumnDef="amount">
            <th mat-header-cell *matHeaderCellDef>Сумма</th>
            <td mat-cell *matCellDef="let r">{{ r.amount | number:'1.2-2' }} {{ r.currency }}</td>
          </ng-container>
          <ng-container matColumnDef="outcome">
            <th mat-header-cell *matHeaderCellDef>Решение</th>
            <td mat-cell *matCellDef="let r"><app-outcome-badge [outcome]="r.outcome" /></td>
          </ng-container>
          <ng-container matColumnDef="riskScore">
            <th mat-header-cell *matHeaderCellDef>Риск</th>
            <td mat-cell *matCellDef="let r">{{ r.riskScore }}</td>
          </ng-container>
          <ng-container matColumnDef="reasonCodes">
            <th mat-header-cell *matHeaderCellDef>Причины</th>
            <td mat-cell *matCellDef="let r">{{ formatReasons(r.reasonCodes) }}</td>
          </ng-container>
          <ng-container matColumnDef="completedAt">
            <th mat-header-cell *matHeaderCellDef>Завершено</th>
            <td mat-cell *matCellDef="let r">{{ r.completedAt | date:'dd.MM.yyyy HH:mm' }}</td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns"></tr>
        </table>
      }
    </div>
    <p class="total">Всего: <strong>{{ total }}</strong></p>
  `,
  styles: `
    .fd-toolbar { margin-bottom: 1.25rem; }
    .table-wrap { margin-top: 0; }
    table { width: 100%; }
    .total { margin-top: 1rem; color: var(--text-secondary); }
    code { font-size: 0.85rem; background: #f1f5f9; padding: 0.15rem 0.4rem; border-radius: 4px; }
  `,
})
export class ScreeningsComponent implements OnInit {
  private readonly api = inject(ApiService);
  items: ScreeningItem[] = [];
  total = 0;
  paymentId = '';
  outcome = '';
  columns = ['paymentId', 'amount', 'outcome', 'riskScore', 'reasonCodes', 'completedAt'];
  readonly formatReasons = formatReasons;

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.api.getScreenings(1, 50, this.paymentId || undefined, this.outcome || undefined).subscribe((p) => {
      this.items = p.items;
      this.total = p.total;
    });
  }
}
