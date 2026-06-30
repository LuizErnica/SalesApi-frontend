# Sales Frontend — Angular 18

Frontend Angular para o **Sales API** (.NET 10).

## Pré-requisitos

- Node.js 20+
- Angular CLI 18: `npm install -g @angular/cli`
- Backend rodando em `https://localhost:7000`

## Instalação

```bash
npm install
```

## Executar

```bash
npm start
# Acesse: http://localhost:4200
```

O proxy redireciona `/api/*` para `https://localhost:7000` automaticamente.

## Login padrão

| Campo | Valor |
|-------|-------|
| E-mail | admin@salesapi.com |
| Senha | Admin@123 |

## Estrutura

```
src/app/
├── core/
│   ├── models/        # Interfaces TypeScript (espelham DTOs do backend)
│   ├── services/      # AuthService, UserService, ProductService, SaleService, ToastService
│   └── interceptors/  # jwtInterceptor (injeta Bearer token), authGuard, adminGuard
├── features/
│   ├── auth/          # Login, Register
│   ├── dashboard/     # Visão geral com stats e tabelas
│   ├── products/      # CRUD de produtos com filtros
│   ├── sales/         # CRUD de vendas com carrinho e status
│   └── users/         # CRUD de usuários (Admin only)
└── shared/
    └── components/    # LayoutComponent (sidebar), ToastComponent
```

## Funcionalidades

- Autenticação JWT com refresh automático via interceptor
- Controle de acesso por role (Admin/Customer) com guards
- Sidebar responsiva com indicação de rota ativa
- Dashboard com métricas, vendas recentes e alertas de estoque baixo
- CRUD completo de Produtos, Vendas e Usuários com modais
- Carrinho de compras para criação de vendas
- Gerenciamento de status de vendas (Pending → Confirmed/Cancelled)
- Sistema de notificações toast
- Filtros e busca em tabelas
