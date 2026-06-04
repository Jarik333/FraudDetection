import { Component, Input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [MatIconModule],
  template: `
    <article class="stat-card" [class]="tone">
      <div class="icon-wrap" [class]="tone">
        <mat-icon>{{ icon }}</mat-icon>
      </div>
      <div class="body">
        <span class="label">{{ label }}</span>
        <span class="value">{{ value }}</span>
        @if (hint) {
          <span class="hint">{{ hint }}</span>
        }
      </div>
    </article>
  `,
  styles: `
    .stat-card {
      display: flex;
      gap: 1rem;
      padding: 1.25rem 1.35rem;
      background: var(--surface-card);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-sm);
      transition: transform 0.15s ease, box-shadow 0.15s ease;
    }
    .stat-card:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow-md);
    }
    .icon-wrap {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--accent-soft);
      color: var(--accent);
    }
    .icon-wrap.approve { background: #e8f5e9; color: #2e7d32; }
    .icon-wrap.review { background: #fff3e0; color: #e65100; }
    .icon-wrap.block { background: #ffebee; color: #c62828; }
    .icon-wrap.neutral { background: #eef2ff; color: #4338ca; }
    .body { display: flex; flex-direction: column; min-width: 0; }
    .label {
      font-size: 0.8rem;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--text-muted);
      font-weight: 500;
    }
    .value {
      font-size: 1.65rem;
      font-weight: 700;
      line-height: 1.2;
      color: var(--text-primary);
      margin-top: 0.15rem;
    }
    .hint { font-size: 0.8rem; color: var(--text-secondary); margin-top: 0.2rem; }
    .stat-card.approve .value { color: #2e7d32; }
    .stat-card.review .value { color: #e65100; }
    .stat-card.block .value { color: #c62828; }
  `,
})
export class StatCardComponent {
  @Input({ required: true }) label!: string;
  @Input({ required: true }) value!: string | number;
  @Input() hint?: string;
  @Input() icon = 'insights';
  @Input() tone: 'approve' | 'review' | 'block' | 'neutral' = 'neutral';
}
