import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  styles: [`
    .sidebar {
      position: fixed; top: 0; left: 0; bottom: 0;
      width: var(--sidebar-w);
      background: var(--bg-card);
      border-right: 1px solid var(--border);
      display: flex; flex-direction: column;
      z-index: 100;
    }
    .sidebar-logo {
      display: flex; align-items: center; gap: 10px;
      padding: 20px 20px 16px;
      border-bottom: 1px solid var(--border);
    }
    .logo-icon {
      width: 34px; height: 34px; background: var(--primary);
      border-radius: 8px; display: flex; align-items: center;
      justify-content: center; font-size: 18px; flex-shrink: 0;
    }
    .logo-name { font-size: 16px; font-weight: 700; }
    .nav { flex: 1; padding: 12px 10px; display: flex; flex-direction: column; gap: 2px; }
    .nav-link {
      display: flex; align-items: center; gap: 10px;
      padding: 9px 12px; border-radius: 8px;
      color: var(--text-muted); font-size: 13px; font-weight: 500;
      transition: all var(--transition); text-decoration: none;
    }
    .nav-link:hover { background: var(--bg-hover); color: var(--text); }
    .nav-link.active { background: rgba(108,143,255,.12); color: var(--primary); }
    .nav-icon { font-size: 16px; width: 20px; text-align: center; }
    .nav-section {
      font-size: 10px; font-weight: 600; color: var(--text-muted);
      text-transform: uppercase; letter-spacing: .08em;
      padding: 12px 12px 4px;
    }
    .sidebar-footer {
      padding: 12px 10px;
      border-top: 1px solid var(--border);
    }
    .user-info {
      display: flex; align-items: center; gap: 10px;
      padding: 10px 12px; border-radius: 8px;
      cursor: default;
    }
    .avatar {
      width: 32px; height: 32px; border-radius: 50%;
      background: var(--primary); display: flex;
      align-items: center; justify-content: center;
      font-size: 13px; font-weight: 700; flex-shrink: 0;
    }
    .user-name  { font-size: 13px; font-weight: 600; line-height: 1.3; }
    .user-role  { font-size: 11px; color: var(--text-muted); }
    .logout-btn {
      display: flex; align-items: center; gap: 8px;
      width: 100%; padding: 8px 12px; border-radius: 8px;
      background: transparent; color: var(--text-muted);
      font-size: 13px; font-weight: 500;
      transition: all var(--transition); margin-top: 4px;
    }
    .logout-btn:hover { background: rgba(255,92,92,.1); color: var(--danger); }
    .topbar {
      height: var(--header-h); background: var(--bg-card);
      border-bottom: 1px solid var(--border);
      display: flex; align-items: center; padding: 0 24px;
      font-size: 13px; color: var(--text-muted);
    }
    .topbar-breadcrumb { display: flex; align-items: center; gap: 8px; }
  `],
  template: `
    <div class="app-layout">
      <!-- Sidebar -->
      <aside class="sidebar">
        <div class="sidebar-logo">
          <div class="logo-icon">🛒</div>
          <span class="logo-name">Sales API</span>
        </div>

        <nav class="nav">
          <span class="nav-section">Principal</span>
          <a class="nav-link" routerLink="/dashboard" routerLinkActive="active">
            <span class="nav-icon">📊</span> Dashboard
          </a>
          <a class="nav-link" routerLink="/products" routerLinkActive="active">
            <span class="nav-icon">📦</span> Produtos
          </a>
          <a class="nav-link" routerLink="/sales" routerLinkActive="active">
            <span class="nav-icon">🧾</span> Vendas
          </a>
          @if (auth.isAdmin()) {
            <span class="nav-section">Administração</span>
            <a class="nav-link" routerLink="/users" routerLinkActive="active">
              <span class="nav-icon">👥</span> Usuários
            </a>
          }
        </nav>

        <div class="sidebar-footer">
          <div class="user-info">
            <div class="avatar">{{ initial() }}</div>
            <div>
              <div class="user-name">{{ auth.currentUser()?.name }}</div>
              <div class="user-role">{{ auth.currentUser()?.role }}</div>
            </div>
          </div>
          <button class="logout-btn" (click)="auth.logout()">
            <span>🚪</span> Sair
          </button>
        </div>
      </aside>

      <!-- Main -->
      <div class="main-content">
        <router-outlet />
      </div>
    </div>
  `
})
export class LayoutComponent {
  auth = inject(AuthService);
  initial() {
    return (this.auth.currentUser()?.name ?? 'U').charAt(0).toUpperCase();
  }
}
