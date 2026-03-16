# Copilot Instructions - Sistema de Gestão de Estoque

## Quick Reference

```bash
# Development (runs server + queue + logs + vite concurrently)
composer dev

# Run all tests
composer test

# Run a single test file
php artisan test tests/Feature/ExampleTest.php

# Run a single test method
php artisan test --filter=test_method_name

# Clear all caches
php artisan optimize:clear

# Reset database
php artisan migrate:fresh
```

## Architecture

### Stack
- **Backend**: Laravel 12 + Inertia.js 2.x + SQLite
- **Frontend**: React 18 + Tailwind CSS (via Vite)
- **Auth**: Laravel Breeze with Inertia/React

### Request Flow
All pages use Inertia.js - no separate API routes. Controllers return `Inertia::render()` which passes data as props to React page components.

```
routes/web.php → Controller → Inertia::render('Page', $props) → resources/js/Pages/Page.jsx
```

### Role Hierarchy
Four roles with distinct permissions:
- `is_master_admin=true`: Full access, can create all user types, view sales reports
- `role='admin'`: Can create gestores & vendedores, view logs, view sales reports
- `role='gestor_de_estoque'`: CRUD on items/categorias/marcas only (NO selling page)
- `role='vendedor'`: ONLY selling page and customer management

Check permissions with User model methods: `isAdmin()`, `isMasterAdmin()`, `isVendedor()`, `canAccessVendas()`, `canAccessEstoque()`

### Key Middleware
- `SetupMiddleware`: Redirects to `/setup` when no users exist (first-run setup)
- `AdminMiddleware`: Gates admin-only routes (users, logs, sales reports)
- `EstoqueMiddleware`: Blocks vendedor from stock management routes
- `VendedorMiddleware`: Allows vendedor/admin to access selling routes

## Conventions

### Audit Logging
All CRUD actions must be logged via `Log::registrar()`:
```php
Log::registrar(Auth::id(), 'create', 'items', ['id' => $item->id, 'nome' => $item->nome]);
```
For updates, include both `old` and `new` data arrays.

### Portuguese Language
- Model fields, UI text, and flash messages are in Portuguese
- Use `nome` not `name`, `descricao` not `description`, etc.
- Tables: `categorias`, `marcas`, `items`, `logs`, `clientes`, `vendas`, `venda_items`

### Models
All domain models use `SoftDeletes`. Track who created/updated via `created_by` and `updated_by` foreign keys to users.

### React Pages Structure
```
resources/js/Pages/{Resource}/
├── Index.jsx   # List view
├── Create.jsx  # New form
├── Edit.jsx    # Edit form  
└── Show.jsx    # Detail view (optional)
```

All pages wrap content in `AuthenticatedLayout`. Use `@/` alias for imports from `resources/js/`.

### Dark Mode
Support dark mode with Tailwind's `dark:` prefix. The `ThemeToggle` component handles mode switching.
