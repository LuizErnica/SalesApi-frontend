import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-logo">
          <div class="auth-logo-icon">🛒</div>
          <span class="auth-logo-name">Sales API</span>
        </div>

        <h1 class="auth-title">Criar conta</h1>
        <p class="auth-sub">Preencha os dados para se registrar</p>

        <form (ngSubmit)="submit()">
          <div class="form-group">
            <label class="form-label">Nome completo</label>
            <input class="form-control" type="text" [(ngModel)]="name"
              name="name" placeholder="Seu nome" required>
          </div>

          <div class="form-group">
            <label class="form-label">E-mail</label>
            <input class="form-control" type="email" [(ngModel)]="email"
              name="email" placeholder="seu@email.com" required>
          </div>

          <div class="form-group">
            <label class="form-label">Senha</label>
            <input class="form-control" type="password" [(ngModel)]="password"
              name="password" placeholder="Mínimo 6 caracteres" required>
          </div>

          @if (error) {
            <div style="color:var(--danger);font-size:13px;margin-bottom:16px">{{ error }}</div>
          }

          <button class="btn btn-primary w-full" type="submit" [disabled]="loading"
            style="justify-content:center;padding:12px">
            @if (loading) { <span class="spinner" style="width:16px;height:16px"></span> }
            {{ loading ? 'Criando conta...' : 'Criar conta' }}
          </button>
        </form>

        <div class="auth-footer">
          Já tem conta? <a routerLink="/login">Fazer login</a>
        </div>
      </div>
    </div>
  `
})
export class RegisterComponent {
  private auth   = inject(AuthService);
  private router = inject(Router);
  private toast  = inject(ToastService);

  name     = '';
  email    = '';
  password = '';
  loading  = false;
  error    = '';

  submit() {
    if (!this.name || !this.email || !this.password) return;
    this.loading = true;
    this.error   = '';

    this.auth.register({ name: this.name, email: this.email, password: this.password }).subscribe({
      next: () => {
        this.toast.success('Conta criada com sucesso!');
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.error   = err.error?.message ?? 'Erro ao criar conta.';
        this.loading = false;
      }
    });
  }
}
