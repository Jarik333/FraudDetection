import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

interface NavItem {
  path: string;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatIconModule],
  template: `
    <div class="admin-app shell">
      <aside class="sidebar">
        <div class="brand">
          <div class="brand-icon">
            <mat-icon>shield</mat-icon>
          </div>
          <div>
            <span class="brand-title">Fraud Detection</span>
            <span class="brand-sub">AML / Anti-Fraud</span>
          </div>
        </div>

        <nav class="nav">
          @for (item of nav; track item.path) {
            <a [routerLink]="item.path" routerLinkActive="active" class="nav-link">
              <mat-icon>{{ item.icon }}</mat-icon>
              <span>{{ item.label }}</span>
            </a>
          }
        </nav>

        <footer class="sidebar-footer">
          <mat-icon>info_outline</mat-icon>
          <span>Среда разработки</span>
        </footer>
      </aside>

      <div class="main">
        <header class="topbar">
          <span class="topbar-title">Панель мониторинга платежей</span>
        </header>
        <main class="content">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
  styles: `
    .shell {
      display: flex;
      min-height: 100vh;
    }

    .sidebar {
      width: var(--sidebar-width);
      background: var(--sidebar-bg);
      color: #e2e8f0;
      display: flex;
      flex-direction: column;
      padding: 1.25rem 1rem;
      flex-shrink: 0;
    }

    .brand {
      display: flex;
      gap: 0.85rem;
      align-items: center;
      padding: 0.5rem 0.75rem 1.5rem;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      margin-bottom: 1rem;
    }

    .brand-icon {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 14px rgba(99, 102, 241, 0.45);
    }

    .brand-icon mat-icon {
      color: #fff;
    }

    .brand-title {
      display: block;
      font-weight: 700;
      font-size: 1rem;
      color: #f8fafc;
      letter-spacing: -0.02em;
    }

    .brand-sub {
      display: block;
      font-size: 0.72rem;
      color: #94a3b8;
      margin-top: 2px;
    }

    .nav {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      flex: 1;
    }

    .nav-link {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.7rem 0.85rem;
      border-radius: 10px;
      color: #cbd5e1;
      text-decoration: none;
      font-weight: 500;
      font-size: 0.92rem;
      transition: background 0.15s, color 0.15s;
    }

    .nav-link mat-icon {
      font-size: 22px;
      width: 22px;
      height: 22px;
      opacity: 0.9;
    }

    .nav-link:hover {
      background: rgba(255, 255, 255, 0.06);
      color: #f1f5f9;
    }

    .nav-link.active {
      background: rgba(99, 102, 241, 0.25);
      color: #fff;
      box-shadow: inset 0 0 0 1px rgba(129, 140, 248, 0.35);
    }

    .sidebar-footer {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem;
      font-size: 0.75rem;
      color: #64748b;
      margin-top: auto;
    }

    .sidebar-footer mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .main {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    .topbar {
      height: 56px;
      padding: 0 2rem;
      display: flex;
      align-items: center;
      background: var(--surface-card);
      border-bottom: 1px solid var(--border-subtle);
    }

    .topbar-title {
      font-size: 0.9rem;
      color: var(--text-secondary);
      font-weight: 500;
    }

    .content {
      flex: 1;
      padding: 2rem;
      overflow: auto;
    }

    @media (max-width: 900px) {
      .shell { flex-direction: column; }
      .sidebar {
        width: 100%;
        flex-direction: row;
        flex-wrap: wrap;
        align-items: center;
      }
      .nav { flex-direction: row; flex-wrap: wrap; }
      .sidebar-footer { display: none; }
      .content { padding: 1rem; }
    }
  `,
})
export class AppComponent {
  readonly nav: NavItem[] = [
    { path: '/dashboard', label: 'Обзор', icon: 'dashboard' },
    { path: '/test-payment', label: 'Тестовый платёж', icon: 'payments' },
    { path: '/screenings', label: 'Проверки', icon: 'fact_check' },
    { path: '/health', label: 'Сервисы', icon: 'monitor_heart' },
  ];
}
