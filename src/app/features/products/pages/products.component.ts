import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../../core/services/api.services';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { Product, CreateProductDto } from '../../../core/models/models';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-body">
      <div class="page-header">
        <div>
          <h1 class="page-title">Produtos</h1>
          <p class="page-subtitle">{{ filtered().length }} produto(s) encontrado(s)</p>
        </div>
        @if (auth.isAdmin()) {
          <button class="btn btn-primary" (click)="openCreate()">+ Novo Produto</button>
        }
      </div>

      <!-- Filtros -->
      <div class="card" style="margin-bottom:16px;padding:16px">
        <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center">
          <input class="form-control" style="max-width:260px" type="text"
            placeholder="Buscar produto..." [(ngModel)]="search" (input)="filter()">
          <select class="form-control" style="max-width:180px" [(ngModel)]="catFilter" (change)="filter()">
            <option value="">Todas as categorias</option>
            @for (c of categories(); track c) { <option [value]="c">{{ c }}</option> }
          </select>
          <label style="display:flex;align-items:center;gap:8px;font-size:13px;color:var(--text-muted);cursor:pointer">
            <input type="checkbox" [(ngModel)]="onlyActive" (change)="filter()"> Somente ativos
          </label>
        </div>
      </div>

      <!-- Table -->
      <div class="card">
        @if (loading()) {
          <div class="loading-overlay"><span class="spinner"></span></div>
        } @else if (filtered().length === 0) {
          <div class="empty-state">
            <div class="empty-icon">📦</div>
            <div class="empty-title">Nenhum produto encontrado</div>
            <div class="empty-sub">Tente ajustar os filtros ou adicione um novo produto</div>
          </div>
        } @else {
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th><th>Nome</th><th>Categoria</th>
                  <th>Preço</th><th>Estoque</th><th>Status</th>
                  @if (auth.isAdmin()) { <th>Ações</th> }
                </tr>
              </thead>
              <tbody>
                @for (p of filtered(); track p.id) {
                  <tr>
                    <td style="font-family:var(--mono);font-size:12px;color:var(--text-muted)">#{{ p.id }}</td>
                    <td>
                      <div style="font-weight:500">{{ p.name }}</div>
                      <div style="font-size:12px;color:var(--text-muted)">{{ p.description | slice:0:50 }}{{ p.description.length > 50 ? '...' : '' }}</div>
                    </td>
                    <td><span class="badge badge-info">{{ p.category }}</span></td>
                    <td style="font-family:var(--mono);font-weight:600;color:var(--success)">
                      {{ p.price | currency:'BRL':'symbol':'1.2-2' }}
                    </td>
                    <td>
                      <span [class]="stockClass(p.stockQuantity)" style="font-family:var(--mono);font-weight:600">
                        {{ p.stockQuantity }}
                      </span>
                    </td>
                    <td>
                      <span class="badge" [class]="p.isActive ? 'badge-success' : 'badge-gray'">
                        {{ p.isActive ? 'Ativo' : 'Inativo' }}
                      </span>
                    </td>
                    @if (auth.isAdmin()) {
                      <td>
                        <div style="display:flex;gap:6px">
                          <button class="btn btn-ghost btn-sm" (click)="openEdit(p)">✏️ Editar</button>
                          <button class="btn btn-danger btn-sm" (click)="confirmDelete(p)">🗑</button>
                        </div>
                      </td>
                    }
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
    </div>

    <!-- Modal Criar/Editar -->
    @if (showModal()) {
      <div class="modal-overlay" (click)="closeModal()">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <span class="modal-title">{{ editing ? 'Editar Produto' : 'Novo Produto' }}</span>
            <button class="btn btn-ghost btn-icon" (click)="closeModal()">✕</button>
          </div>
          <div class="modal-body">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Nome *</label>
                <input class="form-control" [(ngModel)]="form.name" placeholder="Nome do produto">
              </div>
              <div class="form-group">
                <label class="form-label">Categoria *</label>
                <input class="form-control" [(ngModel)]="form.category" placeholder="Ex: Eletrônicos">
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Descrição</label>
              <textarea class="form-control" [(ngModel)]="form.description"
                placeholder="Descrição do produto" rows="2" style="resize:vertical"></textarea>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Preço *</label>
                <input class="form-control" type="number" [(ngModel)]="form.price"
                  placeholder="0.00" step="0.01" min="0.01">
              </div>
              <div class="form-group">
                <label class="form-label">Estoque *</label>
                <input class="form-control" type="number" [(ngModel)]="form.stockQuantity"
                  placeholder="0" min="0">
              </div>
            </div>
            @if (editing) {
              <div class="form-group">
                <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:13px">
                  <input type="checkbox" [(ngModel)]="form.isActive"> Produto ativo
                </label>
              </div>
            }
          </div>
          <div class="modal-footer">
            <button class="btn btn-ghost" (click)="closeModal()">Cancelar</button>
            <button class="btn btn-primary" (click)="save()" [disabled]="saving()">
              @if (saving()) { <span class="spinner" style="width:14px;height:14px"></span> }
              {{ saving() ? 'Salvando...' : 'Salvar' }}
            </button>
          </div>
        </div>
      </div>
    }

    <!-- Confirm Delete -->
    @if (deleteTarget()) {
      <div class="modal-overlay" (click)="deleteTarget.set(null)">
        <div class="modal" style="max-width:380px" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <span class="modal-title">Excluir Produto</span>
            <button class="btn btn-ghost btn-icon" (click)="deleteTarget.set(null)">✕</button>
          </div>
          <div class="modal-body">
            <p style="color:var(--text-muted)">Tem certeza que deseja excluir <strong style="color:var(--text)">{{ deleteTarget()?.name }}</strong>? Esta ação não pode ser desfeita.</p>
          </div>
          <div class="modal-footer">
            <button class="btn btn-ghost" (click)="deleteTarget.set(null)">Cancelar</button>
            <button class="btn btn-danger" (click)="deleteProduct()" [disabled]="saving()">
              {{ saving() ? 'Excluindo...' : 'Excluir' }}
            </button>
          </div>
        </div>
      </div>
    }
  `
})
export class ProductsComponent implements OnInit {
  private svc   = inject(ProductService);
  auth          = inject(AuthService);
  private toast = inject(ToastService);

  products     = signal<Product[]>([]);
  filtered     = signal<Product[]>([]);
  loading      = signal(true);
  showModal    = signal(false);
  saving       = signal(false);
  deleteTarget = signal<Product | null>(null);
  editing: Product | null = null;

  search     = '';
  catFilter  = '';
  onlyActive = false;

  form: any = this.emptyForm();

  categories() {
    return [...new Set(this.products().map(p => p.category))].sort();
  }

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.svc.getAll().subscribe({
      next: v => { this.products.set(v); this.filter(); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  filter() {
    let list = this.products();
    if (this.search)     list = list.filter(p => p.name.toLowerCase().includes(this.search.toLowerCase()) || p.description.toLowerCase().includes(this.search.toLowerCase()));
    if (this.catFilter)  list = list.filter(p => p.category === this.catFilter);
    if (this.onlyActive) list = list.filter(p => p.isActive);
    this.filtered.set(list);
  }

  openCreate() { this.editing = null; this.form = this.emptyForm(); this.showModal.set(true); }

  openEdit(p: Product) {
    this.editing = p;
    this.form = { name: p.name, description: p.description, price: p.price, stockQuantity: p.stockQuantity, category: p.category, isActive: p.isActive };
    this.showModal.set(true);
  }

  closeModal() { this.showModal.set(false); }

  save() {
    if (!this.form.name || !this.form.category || !this.form.price) {
      this.toast.error('Preencha os campos obrigatórios.'); return;
    }
    this.saving.set(true);
    const obs = this.editing
      ? this.svc.update(this.editing.id, this.form)
      : this.svc.create(this.form);

    obs.subscribe({
      next: () => {
        this.toast.success(this.editing ? 'Produto atualizado!' : 'Produto criado!');
        this.closeModal(); this.load(); this.saving.set(false);
      },
      error: () => this.saving.set(false)
    });
  }

  confirmDelete(p: Product) { this.deleteTarget.set(p); }

  deleteProduct() {
    const p = this.deleteTarget();
    if (!p) return;
    this.saving.set(true);
    this.svc.delete(p.id).subscribe({
      next: () => {
        this.toast.success('Produto excluído!');
        this.deleteTarget.set(null); this.load(); this.saving.set(false);
      },
      error: () => this.saving.set(false)
    });
  }

  emptyForm() { return { name: '', description: '', price: 0, stockQuantity: 0, category: '', isActive: true }; }

  stockClass(q: number) {
    if (q === 0) return 'text-danger';
    if (q <= 5)  return 'text-warning';
    return 'text-success';
  }
}
