import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-logo">
          <div class="auth-logo-icon">🛒</div>
          <span class="auth-logo-name">Sales API</span>
        </div>

        <h1 class="auth-title">Bem-vindo de volta</h1>
        <p class="auth-sub">Faça login para acessar o painel</p>

        <form (ngSubmit)="submit()">
          <div class="form-group">
            <label class="form-label">E-mail</label>
            <input class="form-control" type="email" [(ngModel)]="email"
              name="email" placeholder="admin@salesapi.com" required autocomplete="email">
          </div>

          <div class="form-group">
            <label class="form-label">Senha</label>
            <input class="form-control" type="password" [(ngModel)]="password"
              name="password" placeholder="••••••••" required autocomplete="current-password">
          </div>

          @if (error) {
            <div style="color:var(--danger);font-size:13px;margin-bottom:16px">{{ error }}</div>
          }

          <button class="btn btn-primary w-full" type="submit" [disabled]="loading"
            style="justify-content:center;padding:12px">
            @if (loading) { <span class="spinner" style="width:16px;height:16px"></span> }
            {{ loading ? 'Entrando...' : 'Entrar' }}
          </button>
        </form>

        <div class="auth-footer">
          Não tem conta? <a routerLink="/register">Criar conta</a>
        </div>

        <div style="margin-top:24px;padding:14px;background:var(--bg);border-radius:8px;font-size:12px;color:var(--text-muted)">
          <strong style="color:var(--text)">Admin padrão</strong><br>
          E-mail: admin&#64;salesapi.com<br>
          Senha: Admin&#64;123
        </div>
      </div>
    </div>
  `
})
export class LoginComponent {
  private auth   = inject(AuthService);
  private router = inject(Router);
  private toast  = inject(ToastService);

  email    = '';
  password = '';
  loading  = false;
  error    = '';

  submit() {
    if (!this.email || !this.password) return;
    this.loading = true;
    this.error   = '';

    this.auth.login({ email: this.email, password: this.password }).subscribe({
      next: () => {
        this.toast.success('Login realizado com sucesso!');
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.error   = err.error?.message ?? 'Credenciais inválidas.';
        this.loading = false;
      }
    });
  }
}
