# Sistema de Gestão de Estoque

Sistema de gerenciamento de estoque local para uma única organização, com controle de usuários, categorias, marcas e itens, incluindo auditoria completa de ações.

## 📋 Visão Geral

Sistema simplificado de gestão de inventário, adaptado do MeuPatrimônio para uso local (single-tenant). Ideal para empresas que precisam controlar seu estoque com diferentes níveis de acesso.

### Características

- **Sistema local** (single-tenant) - dados da sua organização
- **Hierarquia de cargos**: Admin Principal → Administrador → Gestor de Estoque  
- **Criação direta de usuários** (sem auto-registro)
- **Setup inicial** para criar o primeiro administrador
- **Auditoria completa** de todas as ações
- **Modo escuro/claro**

---

## 🏗️ Hierarquia de Cargos

| Cargo | Permissões |
|-------|------------|
| `Admin Principal` | Acesso total, criar todos os tipos de usuários, ver logs |
| `Administrador` | Criar apenas gestores, ver logs |
| `Gestor de Estoque` | CRUD de itens, categorias e marcas |

---

## 🛠️ Stack Tecnológica

### Backend
- PHP 8.4+
- Laravel 12.x
- Inertia.js 2.x
- SQLite (padrão)

### Frontend
- React 18.x
- Tailwind CSS 4.x
- Vite 7.x

---

## 🚀 Instalação

### Requisitos
- PHP 8.4+
- Composer 2.x
- Node.js 18+
- SQLite

### Passo a Passo

```bash
# 1. Instalar dependências PHP
composer install

# 2. Copiar arquivo de ambiente
cp .env.example .env

# 3. Gerar chave da aplicação
php artisan key:generate

# 4. Criar banco de dados SQLite
touch database/database.sqlite

# 5. Executar migrações
php artisan migrate

# 6. Criar link para storage
php artisan storage:link

# 7. Instalar dependências Node.js
npm install

# 8. Compilar frontend
npm run build

# 9. Iniciar servidor
php artisan serve
```

### Primeiro Acesso

Ao acessar pela primeira vez, você será direcionado para a página de **Configuração Inicial** onde criará o Administrador Principal do sistema.

### Credenciais Padrão (Desenvolvimento)

Após executar as migrações e seeds, use as seguintes credenciais:

| Campo | Valor |
|-------|-------|
| **Email** | `admin@sistema.local` |
| **Senha** | `admin123` |

> ⚠️ **Importante:** Altere a senha padrão em produção!

---

## 🔧 Comandos Úteis

```bash
# Desenvolvimento (servidor + vite)
composer dev

# Compilar frontend
npm run build

# Executar testes
composer test

# Limpar cache
php artisan optimize:clear

# Resetar banco de dados
php artisan migrate:fresh
```

---

## 📁 Estrutura do Projeto

```
├── app/
│   ├── Http/Controllers/       # Controllers da API e Web
│   │   ├── SetupController     # Configuração inicial
│   │   ├── UserController      # Gerenciamento de usuários
│   │   └── ...
│   ├── Models/                 # Models Eloquent
│   │   ├── User                # Usuário com roles
│   │   ├── Item, Marca, etc.
│   │   └── Log                 # Auditoria
│   └── Http/Middleware/        # SetupMiddleware, AdminMiddleware
├── resources/js/
│   ├── Pages/                  # Páginas React
│   │   ├── Setup.jsx           # Tela de configuração inicial
│   │   ├── Dashboard.jsx       # Painel principal
│   │   └── Users/, Items/, etc.
│   └── Layouts/                # Layouts React
└── routes/
    └── web.php                 # Rotas da aplicação
```

---

## ⚠️ Solução de Problemas

| Problema | Solução |
|----------|---------|
| Página em branco | Execute `php artisan optimize:clear` |
| Erro de SQLite | Execute `touch database/database.sqlite` |
| Assets não carregam | Execute `npm run build` |
| Erro 419 | Limpe cookies do navegador |

---

## 📄 Licença

Software open-source sob licença [MIT](https://opensource.org/licenses/MIT).
