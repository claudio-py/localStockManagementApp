# Sistema de Gerenciamento de Loja: Gestao de Estoque e Venda

Sistema de gestao de estoque e vendas local para pequenos comercios, com controle de usuarios, categorias, marcas, itens, clientes e vendas, incluindo auditoria completa de acoes.

---

## Resumo

Sistema de gestao de gerenciamento para pequenas lojas, focado em gestao de estoque e venda, utilizando uma abordagem de aplicacao para funcionamento local e offline. O sistema opera inteiramente em uma unica maquina, sem necessidade de conexao com a internet ou infraestrutura de servidor.

---

## Introducao

Existem ainda muitos pequenos comercios que nao informatizaram suas operacoes e, devido ainda disporem de poucos recursos como internet ou aquisicao e manutencao de servidor local, necessitam de uma solucao simples e acessivel. O sistema e voltado para execucao offline em uma unica maquina local, atendendo essa demanda especifica.

---

## Justificativa

Muitos comerciantes que nao dispoem de recursos monetarios ou tecnologicos, como por exemplo em areas com dificuldades de acesso a internet, ainda operam de forma analogica, nao acompanhando apropriadamente o gerenciamento de suas operacoes. Com isto em vista, foi desenvolvido um sistema para atender esta demanda em particular, oferecendo controle de estoque e vendas sem depender de infraestrutura complexa.

---

## Objetivos

### Objetivo Geral

Gerenciar as vendas e o controle de estoque de uma loja.

### Objetivos Especificos

Atender as necessidades basicas de uma loja sem depender de internet e altos investimentos com infraestrutura, com uma abordagem de implementacao local.

---

## Desenvolvimento

O sistema desenvolvido e uma aplicacao web local (single-tenant) de gestao de estoque e vendas, projetada para atender pequenos comercios que necessitam de controle de inventario e registro de vendas sem depender de servicos em nuvem ou infraestrutura complexa. A aplicacao opera inteiramente em ambiente local, utilizando banco de dados SQLite, e e acessada via navegador web.

A arquitetura segue o padrao MVC (Model-View-Controller) implementado com o framework Laravel 12 no backend e React 18 no frontend, integrados pelo Inertia.js 2 que elimina a necessidade de uma API REST separada. O Vite 7 gerencia a compilacao dos assets frontend e o Tailwind CSS 4 fornece a estilizacao. A autenticacao e gerenciada pelo Laravel Breeze com Sanctum para controle de sessao.

O sistema implementa uma hierarquia de cargos com quatro niveis de acesso, cada um com permissoes especificas:

- **Administrador Principal (Master Admin)**: possui acesso total ao sistema, incluindo criacao de todos os tipos de usuarios, visualizacao de logs de auditoria, relatorios de vendas e painel estatistico.
- **Administrador**: pode criar gestores e vendedores, acessar logs de auditoria e relatorios de vendas.
- **Gestor de Estoque**: acesso restrito ao gerenciamento de itens, categorias e marcas (CRUD completo), importacao e exportacao de itens via planilha Excel. Nao possui acesso ao modulo de vendas.
- **Vendedor**: acesso exclusivo a pagina de vendas e gestao de clientes. Nao possui acesso ao modulo de estoque.

O fluxo de uso da aplicacao inicia-se com a configuracao inicial (/setup), onde o primeiro administrador principal e criado. A partir desse ponto, esse administrador pode criar os demais usuarios do sistema. Gestores de estoque cadastram marcas, categorias e itens, podendo tambem importar itens em lote via arquivo Excel (.xlsx). Vendedores registram clientes e realizam vendas selecionando itens do estoque, sendo o total calculado automaticamente e o estoque decrementado. Todas as acoes de criacao, edicao e exclusao sao registradas automaticamente na tabela de logs para fins de auditoria.

O sistema aplica normalizacao automatica nos campos de texto de itens, marcas e categorias: os nomes e descricoes dessas entidades sao convertidos para letras maiusculas e os acentos sao removidos (por exemplo, "Informatica" torna-se "INFORMATICA"). Os nomes de usuarios e clientes nao passam por essa normalizacao, sendo armazenados conforme digitados. Na importacao de itens via Excel, itens com nomes ja existentes tem o estoque somado ao valor atual, evitando duplicacoes.

### Modelo de Dados

O banco de dados relacional e composto por sete entidades principais e duas tabelas associativas (pivots). Os relacionamentos entre as entidades sao representados no diagrama a seguir:

```
users 1──N marcas        (created_by)
users 1──N categorias    (created_by)
users 1──N items         (created_by)
users 1──N clientes      (created_by)
users 1──N vendas        (user_id / vendedor)
users 1──N logs          (user_id)

marcas   N──M categorias  (pivot: marca_categoria)
items    N──1 marcas      (marca_id)
items    N──M categorias  (pivot: item_categoria)

clientes 1──N vendas      (cliente_id)
vendas   1──N venda_items (venda_id, cascade delete)
items    1──N venda_items (item_id)
```

#### Diagrama Entidade-Relacionamento (PlantUML)

```plantuml
@startuml Modelo de Dados - Sistema de Gestao de Estoque

skinparam linetype ortho
skinparam entity {
    BackgroundColor #FEFECE
    BorderColor #A80036
}

entity "users" as users {
    * id : integer <<PK>>
    --
    * nome : varchar
    cpf : varchar(14) <<unique>>
    * email : varchar <<unique>>
    * password : varchar
    cod_funcionario : varchar(20)
    * role : varchar
    * active : boolean
    * is_master_admin : boolean
    created_at : timestamp
    updated_at : timestamp
    deleted_at : timestamp
}

entity "marcas" as marcas {
    * id : integer <<PK>>
    --
    * nome : varchar
    * created_by : integer <<FK>>
    updated_by : integer <<FK>>
    created_at : timestamp
    updated_at : timestamp
    deleted_at : timestamp
}

entity "categorias" as categorias {
    * id : integer <<PK>>
    --
    * nome : varchar
    * created_by : integer <<FK>>
    updated_by : integer <<FK>>
    created_at : timestamp
    updated_at : timestamp
    deleted_at : timestamp
}

entity "marca_categoria" as mc {
    * marca_id : integer <<FK>>
    * categoria_id : integer <<FK>>
    --
    created_at : timestamp
}

entity "items" as items {
    * id : integer <<PK>>
    --
    * nome : varchar
    descricao : text
    imagem : varchar
    valor : decimal(10,2)
    * estoque : integer
    marca_id : integer <<FK>>
    * created_by : integer <<FK>>
    updated_by : integer <<FK>>
    created_at : timestamp
    updated_at : timestamp
    deleted_at : timestamp
}

entity "item_categoria" as ic {
    * item_id : integer <<FK>>
    * categoria_id : integer <<FK>>
    --
    created_at : timestamp
}

entity "clientes" as clientes {
    * id : integer <<PK>>
    --
    * nome : varchar
    telefone : varchar(20)
    email : varchar
    endereco : varchar
    created_by : integer <<FK>>
    updated_by : integer <<FK>>
    created_at : timestamp
    updated_at : timestamp
    deleted_at : timestamp
}

entity "vendas" as vendas {
    * id : integer <<PK>>
    --
    cliente_id : integer <<FK>>
    * user_id : integer <<FK>>
    * total : decimal(10,2)
    observacoes : text
    created_at : timestamp
    updated_at : timestamp
}

entity "venda_items" as venda_items {
    * id : integer <<PK>>
    --
    * venda_id : integer <<FK>>
    * item_id : integer <<FK>>
    * quantidade : integer
    * preco_unitario : decimal(10,2)
    * subtotal : decimal(10,2)
    created_at : timestamp
    updated_at : timestamp
}

entity "logs" as logs {
    * id : integer <<PK>>
    --
    * user_id : integer <<FK>>
    * action_type : varchar
    action_table : varchar
    action_data : json
    * action_timestamp : timestamp
}

' -- Relacionamentos --

users ||--o{ marcas : "created_by"
users ||--o{ categorias : "created_by"
users ||--o{ items : "created_by"
users ||--o{ clientes : "created_by"
users ||--o{ vendas : "user_id"
users ||--o{ logs : "user_id"

marcas ||--o{ mc : "marca_id"
categorias ||--o{ mc : "categoria_id"

marcas ||--o{ items : "marca_id"

items ||--o{ ic : "item_id"
categorias ||--o{ ic : "categoria_id"

clientes ||--o{ vendas : "cliente_id"

vendas ||--|{ venda_items : "venda_id"
items ||--o{ venda_items : "item_id"

@enduml
```

### Diagrama de Casos de Uso

Os diagramas de casos de uso foram separados por ator para facilitar a visualizacao.

#### Gestor de Estoque

```plantuml
@startuml Casos de Uso - Gestor de Estoque

left to right direction

actor "Gestor de\nEstoque" as G

rectangle "Sistema de Gestao de Estoque" {

    package "Acesso" {
        usecase "Fazer login" as UC01
        usecase "Fazer logout" as UC02
        usecase "Visualizar dashboard" as UC03
        usecase "Editar perfil" as UC04
    }

    package "Itens" {
        usecase "Cadastrar item" as UC06
        usecase "Editar item" as UC07
        usecase "Excluir item" as UC08
        usecase "Listar itens" as UC09
        usecase "Visualizar item" as UC10
        usecase "Importar via Excel" as UC11
        usecase "Exportar para Excel" as UC12
    }

    package "Marcas" {
        usecase "Cadastrar marca" as UC14
        usecase "Editar marca" as UC15
        usecase "Excluir marca" as UC16
        usecase "Listar marcas" as UC17
    }

    package "Categorias" {
        usecase "Cadastrar categoria" as UC18
        usecase "Editar categoria" as UC19
        usecase "Excluir categoria" as UC20
        usecase "Listar categorias" as UC21
    }
}

G -- UC01
G -- UC02
G -- UC03
G -- UC04
G -- UC06
G -- UC07
G -- UC08
G -- UC09
G -- UC10
G -- UC11
G -- UC12
G -- UC14
G -- UC15
G -- UC16
G -- UC17
G -- UC18
G -- UC19
G -- UC20
G -- UC21

UC11 ..> UC06 : <<include>>

@enduml
```

#### Vendedor

```plantuml
@startuml Casos de Uso - Vendedor

left to right direction

actor "Vendedor" as V

rectangle "Sistema de Gestao de Estoque" {

    package "Acesso" {
        usecase "Fazer login" as UC01
        usecase "Fazer logout" as UC02
        usecase "Visualizar dashboard" as UC03
        usecase "Editar perfil" as UC04
    }

    package "Vendas" {
        usecase "Registrar venda" as UC22
        usecase "Cadastrar cliente\n(na tela de venda)" as UC23
    }

    package "Clientes" {
        usecase "Cadastrar cliente" as UC24
        usecase "Editar cliente" as UC25
        usecase "Excluir cliente" as UC26
        usecase "Listar clientes" as UC27
    }
}

V -- UC01
V -- UC02
V -- UC03
V -- UC04
V -- UC22
V -- UC23
V -- UC24
V -- UC25
V -- UC26
V -- UC27

@enduml
```

#### Administrador

```plantuml
@startuml Casos de Uso - Administrador

left to right direction

actor "Administrador" as A

rectangle "Sistema de Gestao de Estoque" {

    package "Acesso" {
        usecase "Fazer login" as UC01
        usecase "Fazer logout" as UC02
        usecase "Visualizar dashboard" as UC03
        usecase "Editar perfil" as UC04
    }

    package "Usuarios" {
        usecase "Cadastrar usuario" as UC28
        usecase "Editar usuario" as UC29
        usecase "Ativar/desativar usuario" as UC30
        usecase "Listar usuarios" as UC31
    }

    package "Auditoria" {
        usecase "Visualizar logs" as UC32
        usecase "Visualizar detalhes\ndo log" as UC33
    }

    package "Relatorios de Vendas" {
        usecase "Visualizar relatorio\nde vendas" as UC34
        usecase "Visualizar detalhes\nda venda" as UC35
    }

    package "Estatisticas" {
        usecase "Visualizar estatisticas\ndo dashboard" as UC36
    }
}

A -- UC01
A -- UC02
A -- UC03
A -- UC04
A -- UC28
A -- UC29
A -- UC30
A -- UC31
A -- UC32
A -- UC33
A -- UC34
A -- UC35
A -- UC36

note right of A
    O Administrador tambem herda
    todos os casos de uso do
    Gestor de Estoque e do Vendedor.
end note

@enduml
```

#### Administrador Principal

```plantuml
@startuml Casos de Uso - Administrador Principal

left to right direction

actor "Administrador\nPrincipal" as MA
actor "Administrador" as A

MA --|> A : herda

rectangle "Sistema de Gestao de Estoque" {

    package "Configuracao Inicial" {
        usecase "Realizar setup\ninicial" as UC37
    }
}

MA -- UC37

note right of MA
    Herda todos os casos de uso
    do Administrador (que por sua
    vez inclui os do Gestor de
    Estoque e do Vendedor).
end note

@enduml
```

---

## Metodologia

O desenvolvimento do sistema seguiu uma abordagem estruturada, dividida em etapas sequenciais que partiram da concepcao da ideia ate a implementacao final com auxilio de inteligencia artificial.

### Concepcao e Identificacao do Problema

A ideia do sistema surgiu a partir da observacao de que muitos pequenos comercios ainda operam sem ferramentas digitais para controle de estoque e registro de vendas, dependendo de anotacoes manuais ou planilhas avulsas. A proposta foi desenvolver uma solucao simples, local e de baixo custo que nao exigisse infraestrutura em nuvem nem conhecimentos tecnicos avancados por parte do usuario final. O foco inicial foi definido em dois eixos: gestao de estoque (cadastro de produtos, marcas e categorias) e registro de vendas (controle de clientes e transacoes).

### Levantamento de Requisitos

#### Requisitos Funcionais

- **RF01** - O sistema deve permitir a configuracao inicial com criacao do primeiro administrador
- **RF02** - O sistema deve permitir o cadastro, edicao, exclusao e listagem de usuarios com diferentes cargos
- **RF03** - O sistema deve implementar hierarquia de permissoes (Admin Principal, Administrador, Gestor de Estoque, Vendedor)
- **RF04** - O sistema deve permitir ativar e desativar usuarios
- **RF05** - O sistema deve permitir o cadastro, edicao, exclusao e listagem de itens (produtos)
- **RF06** - O sistema deve permitir o cadastro, edicao, exclusao e listagem de marcas
- **RF07** - O sistema deve permitir o cadastro, edicao, exclusao e listagem de categorias
- **RF08** - O sistema deve permitir associar marcas a categorias e itens a categorias (N:M)
- **RF09** - O sistema deve permitir a importacao de itens em lote via arquivo Excel (.xlsx)
- **RF10** - O sistema deve permitir a exportacao de itens para arquivo Excel
- **RF11** - O sistema deve somar o estoque de itens ja existentes ao importar, sem duplicar registros
- **RF12** - O sistema deve permitir o cadastro, edicao, exclusao e listagem de clientes
- **RF13** - O sistema deve permitir o registro de vendas com selecao de itens e calculo automatico do total
- **RF14** - O sistema deve decrementar automaticamente o estoque dos itens vendidos
- **RF15** - O sistema deve registrar automaticamente todas as acoes (create, update, delete, login, logout) em log de auditoria
- **RF16** - O sistema deve permitir a visualizacao de logs de auditoria e relatorios de vendas pelo administrador
- **RF17** - O sistema deve normalizar automaticamente os textos de itens, marcas e categorias (maiusculas e remocao de acentos)
- **RF18** - O sistema deve oferecer alternancia entre tema claro e escuro
- **RF19** - O sistema deve exibir um painel estatistico (dashboard) para o administrador

#### Requisitos Nao Funcionais

- **RNF01** - O sistema deve funcionar inteiramente em ambiente local, sem necessidade de conexao com a internet
- **RNF02** - O sistema deve utilizar banco de dados SQLite, eliminando a necessidade de um servidor de banco de dados separado
- **RNF03** - O sistema deve ser acessado via navegador web (interface responsiva)
- **RNF04** - O sistema deve garantir que senhas sejam armazenadas com criptografia (bcrypt)
- **RNF05** - O sistema deve implementar exclusao logica (soft delete) para preservar a integridade referencial dos dados
- **RNF06** - O sistema deve ser executavel com requisitos minimos: PHP 8.4+, Node.js 18+ e Composer 2.x
- **RNF07** - O sistema deve responder as interacoes do usuario sem recarregamento completo da pagina (SPA via Inertia.js)
- **RNF08** - O sistema deve restringir o acesso as funcionalidades conforme o cargo do usuario autenticado

### Modelagem de Dados

A modelagem de dados foi conduzida em tres etapas progressivas:

**Modelo Conceitual** - Identificacao das entidades principais (Usuario, Item, Marca, Categoria, Cliente, Venda, Item da Venda e Log) e seus relacionamentos de forma abstrata, sem detalhes tecnicos de implementacao.

**Modelo Logico** - Definicao das tabelas, atributos, tipos de dados, chaves primarias e estrangeiras. Criacao das tabelas intermediarias (pivots) marca_categoria e item_categoria para resolver os relacionamentos N:M. Adicao de campos de auditoria (created_by, updated_by) e exclusao logica (deleted_at).

**Normalizacao** - Aplicacao das tres formas normais:

- **1FN**: todos os atributos contem valores atomicos; campos multivalorados (categorias de um item) foram resolvidos com tabelas associativas
- **2FN**: todos os atributos nao-chave dependem integralmente da chave primaria; tabelas pivot utilizam chaves compostas
- **3FN**: nao existem dependencias transitivas; o campo subtotal em venda_items foi mantido por decisao de projeto para preservar o valor historico da venda

### Desenvolvimento com Assistencia de IA

Apos a conclusao da modelagem, o desenvolvimento foi conduzido com auxilio de ferramentas de inteligencia artificial generativa, auxiliando na geracao de codigo boilerplate, implementacao das regras de negocio, configuracao da autenticacao e permissoes, desenvolvimento dos componentes de interface e implementacao da logica de importacao/exportacao de planilhas Excel.

O papel do desenvolvedor concentrou-se na definicao da arquitetura, nas decisoes de projeto, na validacao do codigo gerado e nos testes de funcionamento. A IA atuou como aceleradora do processo de desenvolvimento, nao como substituta da tomada de decisao tecnica.

### Stack Tecnologica

- **Backend**: PHP 8.4+ / Laravel 12.x / Inertia.js 2.x / Laravel Breeze 2.x / Sanctum 4.x / PhpSpreadsheet 5.x
- **Frontend**: React 18.x / Tailwind CSS 4.x / Vite 7.x / Ziggy 2.x
- **Banco de Dados**: SQLite

---

## Instalacao

### Requisitos

- PHP 8.4+
- Composer 2.x
- Node.js 18+
- SQLite

### Passo a Passo

```bash
# 1. Instalar dependencias PHP
composer install

# 2. Copiar arquivo de ambiente
cp .env.example .env

# 3. Gerar chave da aplicacao
php artisan key:generate

# 4. Criar banco de dados SQLite
touch database/database.sqlite

# 5. Executar migracoes
php artisan migrate

# 6. Criar link para storage
php artisan storage:link

# 7. Instalar dependencias Node.js
npm install

# 8. Compilar frontend
npm run build

# 9. Iniciar servidor
php artisan serve
```

### Primeiro Acesso

Ao acessar pela primeira vez, voce sera direcionado para a pagina de **Configuracao Inicial** onde criara o Administrador Principal do sistema. A partir dele, os demais usuarios podem ser criados dentro do proprio sistema.

---

## Comandos Uteis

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

## Estrutura do Projeto

```
├── app/
│   ├── Http/Controllers/       # Controllers Web
│   │   ├── SetupController     # Configuracao inicial
│   │   ├── UserController      # Gerenciamento de usuarios
│   │   ├── ItemController      # CRUD de itens
│   │   ├── VendaController     # Registro de vendas
│   │   ├── ClienteController   # Gestao de clientes
│   │   ├── DashboardController # Painel estatistico
│   │   ├── AdminLogController  # Logs de auditoria
│   │   └── ...
│   ├── Models/                 # Models Eloquent
│   │   ├── User, Item, Marca, Categoria
│   │   ├── Cliente, Venda, VendaItem
│   │   └── Log                 # Auditoria
│   ├── Traits/                 # NormalizesText
│   └── Http/Middleware/        # Controle de acesso por cargo
├── resources/js/
│   ├── Pages/                  # Paginas React
│   │   ├── Setup.jsx, Dashboard.jsx
│   │   ├── Items/, Marcas/, Categorias/
│   │   ├── Vendas/, Clientes/
│   │   ├── Users/, Admin/
│   │   └── Auth/, Profile/
│   ├── Layouts/                # Layouts React
│   └── Components/             # Componentes reutilizaveis
├── database/
│   ├── migrations/             # Estrutura do banco
│   └── seeders/                # Dados de teste
└── routes/
    └── web.php                 # Rotas da aplicacao
```

---

## Solucao de Problemas

- **Pagina em branco**: Execute `php artisan optimize:clear`
- **Erro de SQLite**: Execute `touch database/database.sqlite`
- **Assets nao carregam**: Execute `npm run build`
- **Erro 419**: Limpe cookies do navegador

---

## Licenca

Software open-source sob licenca [MIT](https://opensource.org/licenses/MIT).
