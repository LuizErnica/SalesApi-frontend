import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../../core/services/api.services';
import { SaleService } from '../../../core/services/api.services';
import { UserService } from '../../../core/services/api.services';
import { AuthService } from '../../../core/services/auth.service';
import { Sale, Product } from '../../../core/models/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  styles: [`
    .recent-table td:first-child { font-family: var(--mono); font-size: 12px; color: var(--text-muted); }
    .amount { font-family: var(--mono); font-weight: 600; color: var(--success); }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    @media (max-width: 900px) { .grid-2 { grid-template-columns: 1fr; } }
  `],
  template: `
    <div class="page-body">
      <div class="page-header">
        <div>
          <h1 class="page-title">Dashboard</h1>
          <p class="page-subtitle">Visão geral do sistema</p>
        </div>
        <a class="btn btn-primary" routerLink="/sales">+ Nova Venda</a>
      </div>

      <!-- Stats -->
      <div class="stats-grid">
        <div class="stat-card">
          <span class="stat-label">Total de Vendas</span>
          <span class="stat-value" style="color:var(--primary)">{{ totalSales() }}</span>
          <span class="stat-sub">cadastradas no sistema</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Receita Total</span>
          <span class="stat-value" style="color:var(--success)">
            {{ revenue() | currency:'BRL':'symbol':'1.2-2' }}
          </span>
          <span class="stat-sub">em vendas confirmadas</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Produtos</span>
          <span class="stat-value" style="color:var(--warning)">{{ totalProducts() }}</span>
          <span class="stat-sub">cadastrados no catálogo</span>
        </div>
        @if (auth.isAdmin()) {
          <div class="stat-card">
            <span class="stat-label">Usuários</span>
            <span class="stat-value" style="color:var(--text)">{{ totalUsers() }}</span>
            <span class="stat-sub">registrados</span>
          </div>
        }
      </div>

      <div class="grid-2">
        <!-- Vendas recentes -->
        <div class="card">
          <div class="card-header">
            <span class="card-title">Vendas Recentes</span>
            <a class="btn btn-ghost btn-sm" routerLink="/sales">Ver todas</a>
          </div>
          @if (loadingSales()) {
            <div class="loading-overlay"><span class="spinner"></span></div>
          } @else if (recentSales().length === 0) {
            <div class="empty-state">
              <div class="empty-icon">🧾</div>
              <div class="empty-title">Nenhuma venda ainda</div>
            </div>
          } @else {
            <div class="table-wrap">
              <table class="recent-table">
                <thead>
                  <tr>
                    <th>#</th><th>Cliente</th><th>Total</th><th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  @for (s of recentSales(); track s.id) {
                    <tr>
                      <td>#{{ s.id }}</td>
                      <td>{{ s.userName }}</td>
                      <td class="amount">{{ s.totalAmount | currency:'BRL':'symbol':'1.2-2' }}</td>
                      <td><span class="badge" [class]="badgeClass(s.status)">{{ s.status }}</span></td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>

        <!-- Produtos com baixo estoque -->
        <div class="card">
          <div class="card-header">
            <span class="card-title">Estoque Baixo</span>
            <a class="btn btn-ghost btn-sm" routerLink="/products">Ver todos</a>
          </div>
          @if (lowStock().length === 0 && !loadingProducts()) {
            <div class="empty-state">
              <div class="empty-icon">✅</div>
              <div class="empty-title">Estoque normalizado</div>
              <div class="empty-sub">Todos os produtos têm estoque suficiente</div>
            </div>
          } @else {
            <div class="table-wrap">
              <table>
                <thead>
                  <tr><th>Produto</th><th>Categoria</th><th>Estoque</th></tr>
                </thead>
                <tbody>
                  @for (p of lowStock(); track p.id) {
                    <tr>
                      <td>{{ p.name }}</td>
                      <td><span class="badge badge-info">{{ p.category }}</span></td>
                      <td>
                        <span [class]="p.stockQuantity === 0 ? 'text-danger' : 'text-warning'" style="font-family:var(--mono);font-weight:600">
                          {{ p.stockQuantity }}
                        </span>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  private salesSvc    = inject(SaleService);
  private productsSvc = inject(ProductService);
  private usersSvc    = inject(UserService);
  auth = inject(AuthService);

  sales         = signal<Sale[]>([]);
  products      = signal<Product[]>([]);
  totalUsers    = signal(0);
  loadingSales    = signal(true);
  loadingProducts = signal(true);

  totalSales()    { return this.sales().length; }
  totalProducts() { return this.products().length; }
  revenue()       { return this.sales().filter(s => s.status === 'Confirmed').reduce((a, s) => a + s.totalAmount, 0); }
  recentSales()   { return [...this.sales()].sort((a, b) => b.id - a.id).slice(0, 5); }
  lowStock()      { return this.products().filter(p => p.stockQuantity <= 5).sort((a, b) => a.stockQuantity - b.stockQuantity).slice(0, 6); }

  ngOnInit() {
    this.salesSvc.getAll().subscribe({ next: v => { this.sales.set(v); this.loadingSales.set(false); }, error: () => this.loadingSales.set(false) });
    this.productsSvc.getAll().subscribe({ next: v => { this.products.set(v); this.loadingProducts.set(false); }, error: () => this.loadingProducts.set(false) });
    if (this.auth.isAdmin()) {
      this.usersSvc.getAll().subscribe({ next: v => this.totalUsers.set(v.length) });
    }
  }

  badgeClass(status: string) {
    return { Confirmed: 'badge badge-success', Pending: 'badge badge-warning', Cancelled: 'badge badge-danger' }[status] ?? 'badge badge-gray';
  }
}
