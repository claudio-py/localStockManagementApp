# Sistema de Gestão de Estoque Local - Project Summary

## 📋 Overview
A **Single-Tenant Stock Management System** for local organizations. Features user management with hierarchical roles, inventory control, sales registration, customer management, and complete audit logging.

> **Note**: This is a simplified local version adapted from MeuPatrimônio (multi-tenant SaaS). No workspaces, no self-registration, no invitations.

---

## 🏗️ Architecture

### Single-Tenant Model
- **Direct user creation**: Admins create user accounts directly
- **No workspaces**: All data belongs to the single organization
- **Setup flow**: First access creates the Master Admin account
- **Role-based access control**: Four distinct permission levels

---

## 🎯 Core Requirements

### 1. **Flexible Category & Brand System**
- Many-to-many relationship between **Categories** and **Brands**
- Items can belong to multiple categories
- Items belong to a single brand (optional)

### 2. **User Roles & Hierarchy**
| Role | Description | Permissions |
|------|-------------|-------------|
| `is_master_admin=true` | Master Admin | Full access, create all user types, view logs, sales reports |
| `role='admin'` | Administrator | Create gestores & vendedores, view logs, sales reports |
| `role='gestor_de_estoque'` | Stock Manager | CRUD items/categorias/marcas only (NO selling page) |
| `role='vendedor'` | Seller | ONLY selling page & customer management |

### 3. **User Management Rules**
- **No self-registration** - Users are created by admins
- **Setup page** creates first Master Admin when no users exist
- **User deactivation** - Users can be deactivated, not deleted (soft delete)
- **Hierarchical creation**:
  - Master Admin can create: admin, gestor_de_estoque, vendedor
  - Admin can create: gestor_de_estoque, vendedor

### 4. **Selling System**
- **Vendedor role**: Can only access Vendas (selling) and Clientes pages
- **Gestor role**: Cannot access selling features
- **Admin roles**: Full access to both stock and selling features
- **Sales flow**:
  - Select items with quantity and price
  - Optionally assign a customer
  - Submit sale → stock is automatically deducted
- **Sales reports**: Only visible to admins (Admin > Relatório)

### 5. **Customer Management**
- Customers table with: nome, telefone, email, endereco
- Vendedores and admins can manage customers
- Quick-add customer modal in selling page

### 6. **Audit/Logging System**
- Track ALL user actions (login, logout, create, update, delete, activate, deactivate)
- Log table with:
  - `action_type` - what happened
  - `action_table` - which entity affected
  - `action_data` - JSON details of the operation
- `created_by` / `updated_by` on all major tables
- Only admins can access logs

### 7. **Soft Delete**
- Use `deleted_at` for logical deletion (data preservation)

### 8. **Data Processing**
- All text fields are automatically **normalized** before saving:
  - Converted to **UPPERCASE**
  - Accents and special characters are **removed** (ç→C, á→A, ã→A, etc.)
  - Applied to: Item (`nome`, `descricao`), Marca (`nome`), Categoria (`nome`)
- Uses `NormalizesText` trait (`app/Traits/NormalizesText.php`)
- Case-insensitive unique validation for names
- Excel import with stock merging (existing items get stock added)
- Migration command: `php artisan data:uppercase` (normalizes existing data)

---

## 🗃️ SQL Schema

```sql
-- Users table
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome VARCHAR(255) NOT NULL,
    cpf VARCHAR(14) NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    email_verified_at TIMESTAMP NULL,
    password VARCHAR(255) NOT NULL,
    cod_funcionario VARCHAR(20) NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'gestor_de_estoque',
        -- Values: 'admin', 'gestor_de_estoque', 'vendedor'
    active BOOLEAN NOT NULL DEFAULT 1,
    is_master_admin BOOLEAN NOT NULL DEFAULT 0,
    remember_token VARCHAR(100) NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    deleted_at TIMESTAMP NULL
);

-- Centralized action logging
CREATE TABLE logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    action_type VARCHAR(50) NOT NULL,
    action_table VARCHAR(50) NULL,
    action_data TEXT NULL, -- JSON
    action_timestamp TIMESTAMP NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Brands
CREATE TABLE marcas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome VARCHAR(255) NOT NULL,
    created_by INTEGER NULL,
    updated_by INTEGER NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    deleted_at TIMESTAMP NULL,
    FOREIGN KEY (created_by) REFERENCES users(id),
    FOREIGN KEY (updated_by) REFERENCES users(id)
);

-- Categories
CREATE TABLE categorias (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome VARCHAR(255) NOT NULL,
    created_by INTEGER NULL,
    updated_by INTEGER NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    deleted_at TIMESTAMP NULL,
    FOREIGN KEY (created_by) REFERENCES users(id),
    FOREIGN KEY (updated_by) REFERENCES users(id)
);

-- Brand <-> Category many-to-many
CREATE TABLE marca_categoria (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    marca_id INTEGER NOT NULL,
    categoria_id INTEGER NOT NULL,
    FOREIGN KEY (marca_id) REFERENCES marcas(id) ON DELETE CASCADE,
    FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE CASCADE
);

-- Inventory items
CREATE TABLE items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome VARCHAR(255) NOT NULL,
    descricao TEXT NULL,
    imagem VARCHAR(255) NULL,
    valor DECIMAL(10,2) NOT NULL DEFAULT 0,
    estoque INTEGER NOT NULL DEFAULT 0,
    marca_id INTEGER NULL,
    created_by INTEGER NULL,
    updated_by INTEGER NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    deleted_at TIMESTAMP NULL,
    FOREIGN KEY (marca_id) REFERENCES marcas(id),
    FOREIGN KEY (created_by) REFERENCES users(id),
    FOREIGN KEY (updated_by) REFERENCES users(id)
);

-- Item <-> Category many-to-many
CREATE TABLE item_categoria (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    item_id INTEGER NOT NULL,
    categoria_id INTEGER NOT NULL,
    FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE,
    FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE CASCADE
);

-- Customers
CREATE TABLE clientes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome VARCHAR(255) NOT NULL,
    telefone VARCHAR(20) NULL,
    email VARCHAR(255) NULL,
    endereco VARCHAR(255) NULL,
    created_by INTEGER NULL,
    updated_by INTEGER NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    deleted_at TIMESTAMP NULL,
    FOREIGN KEY (created_by) REFERENCES users(id),
    FOREIGN KEY (updated_by) REFERENCES users(id)
);

-- Sales
CREATE TABLE vendas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cliente_id INTEGER NULL,
    user_id INTEGER NOT NULL, -- vendedor who made the sale
    total DECIMAL(10,2) NOT NULL DEFAULT 0,
    observacoes TEXT NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    FOREIGN KEY (cliente_id) REFERENCES clientes(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Sale items (line items)
CREATE TABLE venda_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    venda_id INTEGER NOT NULL,
    item_id INTEGER NOT NULL,
    quantidade INTEGER NOT NULL,
    preco_unitario DECIMAL(10,2) NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    FOREIGN KEY (venda_id) REFERENCES vendas(id) ON DELETE CASCADE,
    FOREIGN KEY (item_id) REFERENCES items(id)
);
```

---

## 📁 Key Files

### Controllers
- `SetupController.php` - Initial setup (create first admin)
- `UserController.php` - User management (admin only)
- `CategoriaController.php` - Categories CRUD
- `MarcaController.php` - Brands CRUD
- `ItemController.php` - Items CRUD
- `ItemImportController.php` - Excel import for items
- `ItemExportController.php` - Excel export for items
- `ClienteController.php` - Customer management
- `VendaController.php` - Sales registration (vendedor/admin)
- `AdminVendaController.php` - Sales reports (admin only)
- `AdminLogController.php` - Logs viewing (admin only)

### Imports
- `ItemsImport.php` - Excel import logic with validation and marca/categoria lookup

### Models
- `User.php` - isAdmin(), isMasterAdmin(), isVendedor(), canAccessVendas(), canAccessEstoque()
- `Item.php` - with marca, categorias, vendaItems relationships
- `Cliente.php` - with vendas relationship
- `Venda.php` - with cliente, user, vendaItems relationships
- `VendaItem.php` - pivot with item and venda
- `Marca.php`, `Categoria.php` - with createdBy/updatedBy
- `Log.php` - with static registrar() method

### Middleware
- `SetupMiddleware.php` - Redirects to /setup when no users exist
- `AdminMiddleware.php` - Gates admin-only routes
- `EstoqueMiddleware.php` - Blocks vendedor from stock routes
- `VendedorMiddleware.php` - Allows vendedor/admin to selling routes

### React Pages
- `resources/js/Pages/Categorias/` - Categories management
- `resources/js/Pages/Marcas/` - Brands management
- `resources/js/Pages/Items/` - Items management (Index, Create, Edit, Show, Import)
- `resources/js/Pages/Clientes/` - Customer management
- `resources/js/Pages/Vendas/` - Selling page with cart
- `resources/js/Pages/Users/` - User management (admin)
- `resources/js/Pages/Admin/Logs/` - Audit logs (admin)
- `resources/js/Pages/Admin/Vendas/` - Sales reports (admin)

---

## 🔄 Key Flows

### Setup Flow (First Access)
1. No users exist in database
2. SetupMiddleware redirects to /setup
3. User fills: nome, email, password
4. System creates User with is_master_admin=true
5. User redirected to login

### Selling Flow
1. Vendedor goes to /vendas
2. Searches/selects items from available stock
3. Adjusts quantity and price per item
4. Optionally selects or quick-creates a customer
5. Submits sale
6. System validates stock, creates venda record, deducts stock
7. Sale logged in audit system

### Item Import Flow (Excel)
1. Admin/Gestor goes to /items/import
2. Downloads template Excel file with headers and example
3. Fills in items data (nome, descricao, valor, estoque, marca, categorias)
4. Uploads completed Excel file
5. System shows preview with validation results:
   - **"Novo"** badge (green): Item will be created
   - **"+ Estoque"** badge (yellow): Item exists, stock will be added
   - **"Erro"** badge (red): Validation failed
6. Stock calculation shown for existing items: `current + imported = total`
7. Warnings shown for unmatched marcas/categorias
8. User clicks "Importar" to process valid rows
9. All text automatically converted to UPPERCASE
10. Items created or stock updated, logged in audit

**Excel Format:**
| Column | Field | Required |
|--------|-------|----------|
| A | nome | ✅ Yes |
| B | descricao | No |
| C | valor | No |
| D | estoque | ✅ Yes |
| E | marca | No (lookup by name) |
| F | categorias | No (comma-separated) |

### Item Export Flow (Excel)
1. Admin/Gestor goes to /items (Items list page)
2. Clicks "Exportar" button
3. System generates Excel file with all items
4. File downloads automatically: `itens_export_YYYY-MM-DD.xlsx`
5. Export uses same format as import for round-trip compatibility

**Export includes:**
- All items sorted by name
- Marca and categorias as readable names
- Styled header row
- Auto-sized columns

### Role-Based Navigation
- **Vendedor sees**: Painel, Vendas, Clientes
- **Gestor sees**: Painel, Categorias, Marcas, Itens
- **Admin sees**: All above + Usuários, Logs, Relatório

---

## 🔧 Commands

```bash
# Development (server + queue + logs + vite)
composer dev

# Run tests
composer test

# Run single test
php artisan test --filter=test_name

# Clear cache
php artisan optimize:clear

# Reset database
php artisan migrate:fresh

# Convert existing data to uppercase (run once after deployment)
php artisan data:uppercase
```

---

*Updated: 2026-03-16*
