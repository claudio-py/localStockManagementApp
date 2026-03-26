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
| `Admin Principal` | Acesso total, criar todos os tipos de usuários, ver logs, relatórios de vendas |
| `Administrador` | Criar gestores e vendedores, ver logs, relatórios de vendas |
| `Gestor de Estoque` | CRUD de itens, categorias e marcas (sem acesso a vendas) |
| `Vendedor` | Apenas página de vendas e gestão de clientes |

---

## 📊 Dados do Sistema

O sistema gerencia as seguintes entidades de negócio:

### Usuário (Funcionário)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `nome` | texto | ✓ | Nome completo do funcionário |
| `cpf` | texto | | CPF (formato: 000.000.000-00) |
| `email` | texto | ✓ | E-mail de acesso ao sistema |
| `senha` | texto | ✓ | Senha de acesso |
| `cod_funcionario` | texto | | Código interno do funcionário |
| `role` | enum | ✓ | Cargo: `admin`, `gestor_de_estoque`, `vendedor` |
| `active` | boolean | ✓ | Status ativo/inativo |
| `is_master_admin` | boolean | ✓ | Se é Administrador Principal |

### Item (Produto)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `nome` | texto | ✓ | Nome do produto |
| `descricao` | texto | | Descrição detalhada do produto |
| `imagem` | arquivo | | Foto do produto (JPG, PNG) |
| `valor` | decimal | | Preço em R$ (ex: 299.90) |
| `estoque` | inteiro | ✓ | Quantidade em estoque |
| `marca` | referência | | Marca associada |
| `categorias` | lista | | Uma ou mais categorias |

### Marca

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `nome` | texto | ✓ | Nome da marca |
| `categorias` | lista | | Categorias que a marca atende |

### Categoria

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `nome` | texto | ✓ | Nome da categoria |

### Cliente

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `nome` | texto | ✓ | Nome do cliente |
| `telefone` | texto | | Telefone de contato |
| `email` | texto | | E-mail do cliente |
| `endereco` | texto | | Endereço completo |

### Venda

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `cliente` | referência | | Cliente da venda |
| `vendedor` | referência | ✓ | Usuário que realizou a venda |
| `total` | decimal | ✓ | Valor total (calculado automaticamente) |
| `observacoes` | texto | | Observações adicionais |
| `itens` | lista | ✓ | Lista de produtos vendidos |

### Item da Venda

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `item` | referência | ✓ | Produto vendido |
| `quantidade` | inteiro | ✓ | Quantidade vendida |
| `preco_unitario` | decimal | ✓ | Preço unitário no momento da venda |
| `subtotal` | decimal | ✓ | Subtotal (quantidade × preço) |

### Log (Auditoria)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `usuario` | referência | ✓ | Quem realizou a ação |
| `tipo_acao` | enum | ✓ | `create`, `update`, `delete` |
| `tabela` | texto | | Tabela afetada (items, marcas, etc.) |
| `dados` | JSON | | Dados antes/depois da alteração |
| `data_hora` | timestamp | ✓ | Quando a ação ocorreu |

### Processamento de Dados

O sistema aplica automaticamente as seguintes regras ao salvar dados:

- **Maiúsculas**: Todos os textos são convertidos para MAIÚSCULAS
- **Remoção de acentos**: `ç→C`, `á→A`, `ã→A`, `é→E`, `ô→O`, etc.
- **Importação Excel**: Itens existentes têm o estoque somado (não duplica)

Exemplos:
- `"Informática"` → `"INFORMATICA"`
- `"Canção Eletrônica"` → `"CANCAO ELETRONICA"`

### Relacionamentos

```
Usuário ──────────────────┐
    │                     │
    ├── cria → Itens      │
    ├── cria → Marcas     ├── registra → Logs
    ├── cria → Categorias │
    └── realiza → Vendas ─┘
                  │
                  └── contém → Itens da Venda
                        │
Cliente ←─────────────────┘

Marca ←──────── Item ──────────→ Categoria(s)
      (1:N)           (N:M)
```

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

Após executar as migrações e seeds, use as seguintes credenciais para testar cada tipo de usuário:

| Cargo | Email | Senha |
|-------|-------|-------|
| **Admin Principal** | `admin@sistema.local` | `admin123` |
| **Administrador** | `subadmin@sistema.local` | `subadmin123` |
| **Gestor de Estoque** | `gestor@sistema.local` | `gestor123` |
| **Vendedor** | `vendedor@sistema.local` | `vendedor123` |

> ⚠️ **Importante:** Altere as senhas padrão em produção!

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
