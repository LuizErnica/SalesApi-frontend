import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../../core/services/api.services';
import { ToastService } from '../../../core/services/toast.service';
import { User, CreateUserDto } from '../../../core/models/models';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-body">
      <div class="page-header">
        <div>
          <h1 class="page-title">Usuários</h1>
          <p class="page-subtitle">{{ users().length }} usuário(s) cadastrado(s)</p>
        </div>
        <button class="btn btn-primary" (click)="openCreate()">+ Novo Usuário</button>
      </div>

      <div class="card">
        @if (loading()) {
          <div class="loading-overlay"><span class="spinner"></span></div>
        } @else if (users().length === 0) {
          <div class="empty-state">
            <div class="empty-icon">👥</div>
            <div class="empty-title">Nenhum usuário cadastrado</div>
          </div>
        } @else {
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>#</th><th>Nome</th><th>E-mail</th><th>Papel</th><th>Status</th><th>Criado em</th><th>Ações</th></tr>
              </thead>
              <tbody>
                @for (u of users(); track u.id) {
                  <tr>
                    <td style="font-family:var(--mono);font-size:12px;color:var(--text-muted)">#{{ u.id }}</td>
                    <td>
                      <div style="display:flex;align-items:center;gap:10px">
                        <div style="width:32px;height:32px;border-radius:50%;background:var(--primary);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;flex-shrink:0">
                          {{ u.name.charAt(0).toUpperCase() }}
                        </div>
                        <span style="font-weight:500">{{ u.name }}</span>
                      </div>
                    </td>
                    <td style="font-family:var(--mono);font-size:12px;color:var(--text-muted)">{{ u.email }}</td>
                    <td>
                      <span class="badge" [class]="u.role === 'Admin' ? 'badge-danger' : 'badge-info'">
                        {{ u.role }}
                      </span>
                    </td>
                    <td>
                      <span class="badge" [class]="u.isActive ? 'badge-success' : 'badge-gray'">
                        {{ u.isActive ? 'Ativo' : 'Inativo' }}
                      </span>
                    </td>
                    <td style="font-size:12px;color:var(--text-muted)">{{ u.createdAt | date:'dd/MM/yyyy' }}</td>
                    <td>
                      <div style="display:flex;gap:6px">
                        <button class="btn btn-ghost btn-sm" (click)="openEdit(u)">✏️ Editar</button>
                        <button class="btn btn-danger btn-sm" (click)="confirmDelete(u)">🗑</button>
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

    <!-- Modal Criar/Editar -->
    @if (showModal()) {
      <div class="modal-overlay" (click)="closeModal()">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <span class="modal-title">{{ editing ? 'Editar Usuário' : 'Novo Usuário' }}</span>
            <button class="btn btn-ghost btn-icon" (click)="closeModal()">✕</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label class="form-label">Nome *</label>
              <input class="form-control" [(ngModel)]="form.name" placeholder="Nome completo">
            </div>
            <div class="form-group">
              <label class="form-label">E-mail *</label>
              <input class="form-control" type="email" [(ngModel)]="form.email" placeholder="email@exemplo.com">
            </div>
            <div class="form-group">
              <label class="form-label">{{ editing ? 'Nova Senha (deixe em branco para manter)' : 'Senha *' }}</label>
              <input class="form-control" type="password" [(ngModel)]="form.password" placeholder="Mínimo 6 caracteres">
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Papel</label>
                <select class="form-control" [(ngModel)]="form.role">
                  <option value="Customer">Customer</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
              @if (editing) {
                <div class="form-group">
                  <label class="form-label">Status</label>
                  <select class="form-control" [(ngModel)]="form.isActive">
                    <option [ngValue]="true">Ativo</option>
                    <option [ngValue]="false">Inativo</option>
                  </select>
                </div>
              }
            </div>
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
            <span class="modal-title">Excluir Usuário</span>
            <button class="btn btn-ghost btn-icon" (click)="deleteTarget.set(null)">✕</button>
          </div>
          <div class="modal-body">
            <p style="color:var(--text-muted)">Excluir o usuário <strong style="color:var(--text)">{{ deleteTarget()?.name }}</strong>? Esta ação não pode ser desfeita.</p>
          </div>
          <div class="modal-footer">
            <button class="btn btn-ghost" (click)="deleteTarget.set(null)">Cancelar</button>
            <button class="btn btn-danger" (click)="deleteUser()" [disabled]="saving()">Excluir</button>
          </div>
        </div>
      </div>
    }
  `
})
export class UsersComponent implements OnInit {
  private svc   = inject(UserService);
  private toast = inject(ToastService);

  users        = signal<User[]>([]);
  loading      = signal(true);
  showModal    = signal(false);
  saving       = signal(false);
  deleteTarget = signal<User | null>(null);
  editing: User | null = null;

  form: any = this.emptyForm();

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.svc.getAll().subscribe({
      next: v => { this.users.set(v); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  openCreate() { this.editing = null; this.form = this.emptyForm(); this.showModal.set(true); }

  openEdit(u: User) {
    this.editing = u;
    this.form = { name: u.name, email: u.email, password: '', role: u.role, isActive: u.isActive };
    this.showModal.set(true);
  }

  closeModal() { this.showModal.set(false); }

  save() {
    if (!this.form.name || !this.form.email) { this.toast.error('Preencha os campos obrigatórios.'); return; }
    if (!this.editing && !this.form.password) { this.toast.error('A senha é obrigatória.'); return; }
    this.saving.set(true);

    const obs = this.editing
      ? this.svc.update(this.editing.id, {
          name: this.form.name, email: this.form.email,
          password: this.form.password || undefined,
          isActive: this.form.isActive
        })
      : this.svc.create(this.form as CreateUserDto);

    obs.subscribe({
      next: () => {
        this.toast.success(this.editing ? 'Usuário atualizado!' : 'Usuário criado!');
        this.closeModal(); this.load(); this.saving.set(false);
      },
      error: () => this.saving.set(false)
    });
  }

  confirmDelete(u: User) { this.deleteTarget.set(u); }

  deleteUser() {
    const u = this.deleteTarget();
    if (!u) return;
    this.saving.set(true);
    this.svc.delete(u.id).subscribe({
      next: () => {
        this.toast.success('Usuário excluído!');
        this.deleteTarget.set(null); this.load(); this.saving.set(false);
      },
      error: () => this.saving.set(false)
    });
  }

  emptyForm() { return { name: '', email: '', password: '', role: 'Customer', isActive: true }; }
}
