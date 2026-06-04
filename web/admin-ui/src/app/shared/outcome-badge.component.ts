import { Component, Input } from '@angular/core';
import { formatOutcome, outcomeTone } from '../core/locale.util';

@Component({
  selector: 'app-outcome-badge',
  standalone: true,
  template: `
    <span class="badge" [class]="tone">{{ label }}</span>
  `,
  styles: `
    .badge {
      display: inline-flex;
      align-items: center;
      padding: 0.2rem 0.65rem;
      border-radius: 999px;
      font-size: 0.8rem;
      font-weight: 600;
      letter-spacing: 0.02em;
      white-space: nowrap;
    }
    .approve { background: #dcfce7; color: #166534; }
    .review { background: #ffedd5; color: #9a3412; }
    .block { background: #fee2e2; color: #991b1b; }
    .neutral { background: #f1f5f9; color: #475569; }
  `,
})
export class OutcomeBadgeComponent {
  @Input() outcome: string | number | null | undefined;

  get label(): string {
    return formatOutcome(this.outcome);
  }

  get tone(): 'approve' | 'review' | 'block' | 'neutral' {
    return outcomeTone(this.outcome);
  }
}
