import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SaleService, ProductService } from '../../../core/services/api.services';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { Sale, Product } from '../../../core/models/models';

interface CartItem { productId: number; productName: string; quantity: number; unitPrice: number; }

@Component({
  selector: 'app-sales',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-body">
      <div class="page-header">
        <div>
          <h1 class="page-title">Vendas</h1>
          <p class="page-subtitle">{{ sales().length }} venda(s) no sistema</p>
        </div>
        <button class="btn btn-primary" (click)="openCreate()">+ Nova Venda</button>
      </div>

      <!-- Filtro status -->
      <div class="card" style="margin-bottom:16px;padding:16px">
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          @for (s of statuses; track s) {
            <button class="btn" [class]="statusFilter === s ? 'btn-primary' : 'btn-ghost'"
              (click)="statusFilter = s; filter()">{{ s === '' ? 'Todas' : s }}</button>
          }
        </div>
      </div>

      <!-- Table -->
      <div class="card">
        @if (loading()) {
          <div class="loading-overlay"><span class="spinner"></span></div>
        } @else if (filtered().length === 0) {
          <div class="empty-state">
            <div class="empty-icon">🧾</div>
            <div class="empty-title">Nenhuma venda encontrada</div>
          </div>
        } @else {
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th><th>Cliente</th><th>Data</th>
                  <th>Itens</th><th>Total</th><th>Status</th><th>Ações</th>
                </tr>
              </thead>
              <tbody>
                @for (s of filtered(); track s.id) {
                  <tr>
                    <td style="font-family:var(--mono);font-size:12px;color:var(--text-muted)">#{{ s.id }}</td>
                    <td style="font-weight:500">{{ s.userName }}</td>
                    <td style="font-size:12px;color:var(--text-muted)">{{ s.saleDate | date:'dd/MM/yyyy HH:mm' }}</td>
                    <td style="color:var(--text-muted);font-size:13px">{{ s.items.length }} item(s)</td>
                    <td style="font-family:var(--mono);font-weight:600;color:var(--success)">
                      {{ s.totalAmount | currency:'BRL':'symbol':'1.2-2' }}
                    </td>
                    <td><span class="badge" [class]="badgeClass(s.status)">{{ s.status }}</span></td>
                    <td>
                      <div style="display:flex;gap:6px">
                        <button class="btn btn-ghost btn-sm" (click)="viewDetail(s)">👁 Ver</button>
                        @if (auth.isAdmin() && s.status === 'Pending') {
                          <button class="btn btn-success btn-sm" (click)="setStatus(s, 'Confirmed')">✓</button>
                          <button class="btn btn-danger btn-sm" (click)="setStatus(s, 'Cancelled')">✕</button>
                        }
                        @if (auth.isAdmin()) {
                          <button class="btn btn-danger btn-sm" (click)="confirmDelete(s)">🗑</button>
                        }
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
    </div>

    <!-- Modal Nova Venda -->
    @if (showCreate()) {
      <div class="modal-overlay" (click)="showCreate.set(false)">
        <div class="modal" style="max-width:620px" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <span class="modal-title">Nova Venda</span>
            <button class="btn btn-ghost btn-icon" (click)="showCreate.set(false)">✕</button>
          </div>
          <div class="modal-body" style="max-height:70vh;overflow-y:auto">
            <!-- Adicionar item -->
            <div style="background:var(--bg);border-radius:8px;padding:16px;margin-bottom:16px">
              <div class="form-label" style="margin-bottom:12px">Adicionar Produto</div>
              <div style="display:flex;gap:10px;align-items:flex-end">
                <div class="form-group mb-0" style="flex:1">
                  <label class="form-label">Produto</label>
                  <select class="form-control" [(ngModel)]="selectedProduct">
                    <option [ngValue]="null">Selecionar...</option>
                    @for (p of availableProducts(); track p.id) {
                      <option [ngValue]="p">{{ p.name }} — {{ p.price | currency:'BRL':'symbol':'1.2-2' }} (estoque: {{ p.stockQuantity }})</option>
                    }
                  </select>
                </div>
                <div class="form-group mb-0" style="width:100px">
                  <label class="form-label">Qtd</label>
                  <input class="form-control" type="number" [(ngModel)]="qty" min="1" [max]="selectedProduct?.stockQuantity ?? null">
                </div>
                <button class="btn btn-primary" (click)="addToCart()" [disabled]="!selectedProduct">Adicionar</button>
              </div>
            </div>

            <!-- Carrinho -->
            @if (cart().length > 0) {
              <div class="card" style="margin-bottom:16px">
                <div class="card-header"><span class="card-title">Itens da Venda</span></div>
                <table>
                  <thead><tr><th>Produto</th><th>Qtd</th><th>Unit.</th><th>Subtotal</th><th></th></tr></thead>
                  <tbody>
                    @for (item of cart(); track item.productId) {
                      <tr>
                        <td>{{ item.productName }}</td>
                        <td style="font-family:var(--mono)">{{ item.quantity }}</td>
                        <td style="font-family:var(--mono)">{{ item.unitPrice | currency:'BRL':'symbol':'1.2-2' }}</td>
                        <td style="font-family:var(--mono);color:var(--success);font-weight:600">{{ item.quantity * item.unitPrice | currency:'BRL':'symbol':'1.2-2' }}</td>
                        <td><button class="btn btn-danger btn-sm btn-icon" (click)="removeFromCart(item.productId)">✕</button></td>
                      </tr>
                    }
                  </tbody>
                </table>
                <div style="text-align:right;padding:12px 14px;font-size:15px;font-weight:700;font-family:var(--mono);color:var(--success)">
                  Total: {{ cartTotal() | currency:'BRL':'symbol':'1.2-2' }}
                </div>
              </div>
            }

            <div class="form-group">
              <label class="form-label">Observações</label>
              <textarea class="form-control" [(ngModel)]="notes" rows="2" placeholder="Opcional..." style="resize:vertical"></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-ghost" (click)="showCreate.set(false)">Cancelar</button>
            <button class="btn btn-primary" (click)="createSale()" [disabled]="saving() || cart().length === 0">
              @if (saving()) { <span class="spinner" style="width:14px;height:14px"></span> }
              {{ saving() ? 'Criando...' : 'Criar Venda' }}
            </button>
          </div>
        </div>
      </div>
    }

    <!-- Modal Detalhe -->
    @if (detailSale()) {
      <div class="modal-overlay" (click)="detailSale.set(null)">
        <div class="modal" style="max-width:580px" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <span class="modal-title">Venda #{{ detailSale()?.id }}</span>
            <button class="btn btn-ghost btn-icon" (click)="detailSale.set(null)">✕</button>
          </div>
          <div class="modal-body">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px">
              <div><div class="form-label">Cliente</div><div>{{ detailSale()?.userName }}</div></div>
              <div><div class="form-label">Data</div><div>{{ detailSale()?.saleDate | date:'dd/MM/yyyy HH:mm' }}</div></div>
              <div><div class="form-label">Status</div><span class="badge" [class]="badgeClass(detailSale()?.status ?? '')">{{ detailSale()?.status }}</span></div>
              <div><div class="form-label">Total</div><div style="font-family:var(--mono);font-weight:700;color:var(--success);font-size:16px">{{ detailSale()?.totalAmount | currency:'BRL':'symbol':'1.2-2' }}</div></div>
              @if (detailSale()?.notes) {
                <div style="grid-column:1/-1"><div class="form-label">Obs</div><div style="color:var(--text-muted)">{{ detailSale()?.notes }}</div></div>
              }
            </div>
            <div class="table-wrap">
              <table>
                <thead><tr><th>Produto</th><th>Qtd</th><th>Unit.</th><th>Subtotal</th></tr></thead>
                <tbody>
                  @for (item of detailSale()?.items; track item.id) {
                    <tr>
                      <td>{{ item.productName }}</td>
                      <td style="font-family:var(--mono)">{{ item.quantity }}</td>
                      <td style="font-family:var(--mono)">{{ item.unitPrice | currency:'BRL':'symbol':'1.2-2' }}</td>
                      <td style="font-family:var(--mono);color:var(--success);font-weight:600">{{ item.subtotal | currency:'BRL':'symbol':'1.2-2' }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-ghost" (click)="detailSale.set(null)">Fechar</button>
          </div>
        </div>
      </div>
    }

    <!-- Confirm Delete -->
    @if (deleteTarget()) {
      <div class="modal-overlay" (click)="deleteTarget.set(null)">
        <div class="modal" style="max-width:380px" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <span class="modal-title">Excluir Venda</span>
            <button class="btn btn-ghost btn-icon" (click)="deleteTarget.set(null)">✕</button>
          </div>
          <div class="modal-body">
            <p style="color:var(--text-muted)">Excluir a venda <strong style="color:var(--text)">#{{ deleteTarget()?.id }}</strong>? O estoque dos produtos será devolvido.</p>
          </div>
          <div class="modal-footer">
            <button class="btn btn-ghost" (click)="deleteTarget.set(null)">Cancelar</button>
            <button class="btn btn-danger" (click)="deleteSale()" [disabled]="saving()">Excluir</button>
          </div>
        </div>
      </div>
    }
  `
})
export class SalesComponent implements OnInit {
  private svc        = inject(SaleService);
  private productSvc = inject(ProductService);
  auth               = inject(AuthService);
  private toast      = inject(ToastService);

  sales        = signal<Sale[]>([]);
  filtered     = signal<Sale[]>([]);
  allProducts  = signal<Product[]>([]);
  loading      = signal(true);
  showCreate   = signal(false);
  saving       = signal(false);
  detailSale   = signal<Sale | null>(null);
  deleteTarget = signal<Sale | null>(null);

  cart         = signal<CartItem[]>([]);
  selectedProduct: Product | null = null;
  qty          = 1;
  notes        = '';
  statusFilter = '';
  statuses     = ['', 'Pending', 'Confirmed', 'Cancelled'];

  availableProducts() {
    const inCart = this.cart().map(i => i.productId);
    return this.allProducts().filter(p => p.isActive && p.stockQuantity > 0 && !inCart.includes(p.id));
  }

  cartTotal() { return this.cart().reduce((a, i) => a + i.quantity * i.unitPrice, 0); }

  ngOnInit() { this.load(); this.productSvc.getAll().subscribe(v => this.allProducts.set(v)); }

  load() {
    this.loading.set(true);
    const obs = this.auth.isAdmin()
      ? this.svc.getAll()
      : this.svc.getByUser(+this.auth.currentUser()!.token.split('.')[1]);

    // Always use getAll for admin, getByUser for customer
    const userId = this.auth.currentUser() ? this.parseUserId() : 0;
    const req = this.auth.isAdmin() ? this.svc.getAll() : this.svc.getByUser(userId);

    req.subscribe({
      next: v => { this.sales.set(v); this.filter(); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  parseUserId(): number {
    try {
      const token = this.auth.getToken()!;
      return +JSON.parse(atob(token.split('.')[1])).sub;
    } catch { return 0; }
  }

  filter() {
    const list = this.statusFilter
      ? this.sales().filter(s => s.status === this.statusFilter)
      : this.sales();
    this.filtered.set([...list].sort((a, b) => b.id - a.id));
  }

  openCreate() {
    this.cart.set([]); this.notes = ''; this.selectedProduct = null; this.qty = 1;
    this.showCreate.set(true);
  }

  addToCart() {
    if (!this.selectedProduct) return;
    if (this.qty < 1 || this.qty > this.selectedProduct.stockQuantity) {
      this.toast.error('Quantidade inválida.'); return;
    }
    this.cart.update(c => [...c, {
      productId: this.selectedProduct!.id,
      productName: this.selectedProduct!.name,
      quantity: this.qty,
      unitPrice: this.selectedProduct!.price
    }]);
    this.selectedProduct = null; this.qty = 1;
  }

  removeFromCart(productId: number) {
    this.cart.update(c => c.filter(i => i.productId !== productId));
  }

  createSale() {
    if (this.cart().length === 0) return;
    this.saving.set(true);
    const dto = {
      userId: this.parseUserId(),
      notes: this.notes || undefined,
      items: this.cart().map(i => ({ productId: i.productId, quantity: i.quantity }))
    };
    this.svc.create(dto).subscribe({
      next: () => { this.toast.success('Venda criada!'); this.showCreate.set(false); this.load(); this.saving.set(false); },
      error: () => this.saving.set(false)
    });
  }

  viewDetail(s: Sale) { this.detailSale.set(s); }

  setStatus(s: Sale, status: string) {
    this.svc.updateStatus(s.id, status).subscribe({
      next: updated => {
        this.toast.success(`Venda ${status === 'Confirmed' ? 'confirmada' : 'cancelada'}!`);
        this.sales.update(list => list.map(x => x.id === updated.id ? updated : x));
        this.filter();
      }
    });
  }

  confirmDelete(s: Sale) { this.deleteTarget.set(s); }

  deleteSale() {
    const s = this.deleteTarget();
    if (!s) return;
    this.saving.set(true);
    this.svc.delete(s.id).subscribe({
      next: () => {
        this.toast.success('Venda excluída!');
        this.deleteTarget.set(null); this.load(); this.saving.set(false);
      },
      error: () => this.saving.set(false)
    });
  }

  badgeClass(status: string) {
    return { Confirmed: 'badge badge-success', Pending: 'badge badge-warning', Cancelled: 'badge badge-danger' }[status] ?? 'badge badge-gray';
  }
}
