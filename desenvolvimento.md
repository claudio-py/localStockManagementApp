# Desenvolvimento

O sistema desenvolvido e uma aplicacao web local (single-tenant) de gestao de estoque e vendas, projetada para atender pequenos comercios que necessitam de controle de inventario e registro de vendas sem depender de servicos em nuvem ou infraestrutura complexa. A aplicacao opera inteiramente em ambiente local, utilizando banco de dados SQLite, e e acessada via navegador web.

A arquitetura segue o padrao MVC (Model-View-Controller) implementado com o framework Laravel 12 no backend e React 18 no frontend, integrados pelo Inertia.js 2 que elimina a necessidade de uma API REST separada. O Vite 7 gerencia a compilacao dos assets frontend e o Tailwind CSS 4 fornece a estilizacao. A autenticacao e gerenciada pelo Laravel Breeze com Sanctum para controle de sessao.

O sistema implementa uma hierarquia de cargos com quatro niveis de acesso, cada um com permissoes especificas:

- **Administrador Principal (Master Admin)**: possui acesso total ao sistema, incluindo criacao de todos os tipos de usuarios, visualizacao de logs de auditoria, relatorios de vendas e painel estatistico.
- **Administrador**: pode criar gestores e vendedores, acessar logs de auditoria e relatorios de vendas.
- **Gestor de Estoque**: acesso restrito ao gerenciamento de itens, categorias e marcas (CRUD completo), importacao e exportacao de itens via planilha Excel. Nao possui acesso ao modulo de vendas.
- **Vendedor**: acesso exclusivo a pagina de vendas e gestao de clientes. Nao possui acesso ao modulo de estoque.

O fluxo de uso da aplicacao inicia-se com a configuracao inicial (/setup), onde o primeiro administrador principal e criado. A partir desse ponto, esse administrador pode criar os demais usuarios do sistema. Gestores de estoque cadastram marcas, categorias e itens, podendo tambem importar itens em lote via arquivo Excel (.xlsx). Vendedores registram clientes e realizam vendas selecionando itens do estoque, sendo o total calculado automaticamente e o estoque decrementado. Todas as acoes de criacao, edicao e exclusao sao registradas automaticamente na tabela de logs para fins de auditoria.

O sistema aplica normalizacao automatica nos campos de texto de itens, marcas e categorias: os nomes e descricoes dessas entidades sao convertidos para letras maiusculas e os acentos sao removidos (por exemplo, "Informatica" torna-se "INFORMATICA"). Os nomes de usuarios e clientes nao passam por essa normalizacao, sendo armazenados conforme digitados. Na importacao de itens via Excel, itens com nomes ja existentes tem o estoque somado ao valor atual, evitando duplicacoes.

---

## Modelo de Dados

O banco de dados relacional e composto por sete entidades principais e duas tabelas associativas (pivots), organizadas conforme descrito a seguir.

### Tabela: users (Usuarios/Funcionarios)

Armazena os usuarios do sistema com seus respectivos cargos e permissoes.

| Campo            | Tipo         | Obrigatorio | Descricao                                        |
|------------------|--------------|:-----------:|--------------------------------------------------|
| id               | integer (PK) | sim         | Identificador unico                              |
| nome             | varchar      | sim         | Nome completo do funcionario                     |
| cpf              | varchar(14)  | nao         | CPF (formato: 000.000.000-00), unico             |
| email            | varchar      | sim         | E-mail de acesso, unico                          |
| password         | varchar      | sim         | Senha criptografada (bcrypt)                     |
| cod_funcionario  | varchar(20)  | nao         | Codigo interno do funcionario                    |
| role             | varchar      | sim         | Cargo: admin, gestor_de_estoque, vendedor        |
| active           | boolean      | sim         | Status ativo/inativo (padrao: true)              |
| is_master_admin  | boolean      | sim         | Indica se e o Administrador Principal            |
| created_at       | timestamp    | sim         | Data de criacao                                  |
| updated_at       | timestamp    | sim         | Data da ultima atualizacao                       |
| deleted_at       | timestamp    | nao         | Soft delete (exclusao logica)                    |

### Tabela: marcas

Representa as marcas dos produtos comercializados.

| Campo      | Tipo         | Obrigatorio | Descricao                          |
|------------|--------------|:-----------:|------------------------------------|
| id         | integer (PK) | sim         | Identificador unico                |
| nome       | varchar      | sim         | Nome da marca (normalizado)        |
| created_by | integer (FK) | sim         | Usuario que criou o registro       |
| updated_by | integer (FK) | nao         | Ultimo usuario que editou          |
| created_at | timestamp    | sim         | Data de criacao                    |
| updated_at | timestamp    | sim         | Data da ultima atualizacao         |
| deleted_at | timestamp    | nao         | Soft delete                        |

### Tabela: categorias

Classifica os produtos em grupos tematicos.

| Campo      | Tipo         | Obrigatorio | Descricao                          |
|------------|--------------|:-----------:|------------------------------------|
| id         | integer (PK) | sim         | Identificador unico                |
| nome       | varchar      | sim         | Nome da categoria (normalizado)    |
| created_by | integer (FK) | sim         | Usuario que criou o registro       |
| updated_by | integer (FK) | nao         | Ultimo usuario que editou          |
| created_at | timestamp    | sim         | Data de criacao                    |
| updated_at | timestamp    | sim         | Data da ultima atualizacao         |
| deleted_at | timestamp    | nao         | Soft delete                        |

### Tabela: marca_categoria (Pivot)

Relacionamento N:M entre marcas e categorias.

| Campo         | Tipo         | Obrigatorio | Descricao                     |
|---------------|--------------|:-----------:|-------------------------------|
| marca_id      | integer (FK) | sim         | Referencia a tabela marcas    |
| categoria_id  | integer (FK) | sim         | Referencia a tabela categorias|
| created_at    | timestamp    | sim         | Data da associacao            |

### Tabela: items (Produtos)

Registra os produtos do estoque.

| Campo      | Tipo           | Obrigatorio | Descricao                                      |
|------------|----------------|:-----------:|------------------------------------------------|
| id         | integer (PK)   | sim         | Identificador unico                            |
| nome       | varchar        | sim         | Nome do produto (normalizado)                  |
| descricao  | text           | nao         | Descricao detalhada (normalizada)              |
| imagem     | varchar        | nao         | Caminho do arquivo de imagem                   |
| valor      | decimal(10,2)  | nao         | Preco unitario em R$                           |
| estoque    | integer        | sim         | Quantidade em estoque (padrao: 0)              |
| marca_id   | integer (FK)   | nao         | Referencia a tabela marcas                     |
| created_by | integer (FK)   | sim         | Usuario que criou o registro                   |
| updated_by | integer (FK)   | nao         | Ultimo usuario que editou                      |
| created_at | timestamp      | sim         | Data de criacao                                |
| updated_at | timestamp      | sim         | Data da ultima atualizacao                     |
| deleted_at | timestamp      | nao         | Soft delete                                    |

### Tabela: item_categoria (Pivot)

Relacionamento N:M entre itens e categorias.

| Campo         | Tipo         | Obrigatorio | Descricao                      |
|---------------|--------------|:-----------:|--------------------------------|
| item_id       | integer (FK) | sim         | Referencia a tabela items      |
| categoria_id  | integer (FK) | sim         | Referencia a tabela categorias |
| created_at    | timestamp    | sim         | Data da associacao             |

### Tabela: clientes

Armazena os clientes da loja.

| Campo      | Tipo         | Obrigatorio | Descricao                          |
|------------|--------------|:-----------:|------------------------------------|
| id         | integer (PK) | sim         | Identificador unico                |
| nome       | varchar      | sim         | Nome do cliente                    |
| telefone   | varchar(20)  | nao         | Telefone de contato                |
| email      | varchar      | nao         | E-mail do cliente                  |
| endereco   | varchar      | nao         | Endereco completo                  |
| created_by | integer (FK) | nao         | Usuario que criou o registro       |
| updated_by | integer (FK) | nao         | Ultimo usuario que editou          |
| created_at | timestamp    | sim         | Data de criacao                    |
| updated_at | timestamp    | sim         | Data da ultima atualizacao         |
| deleted_at | timestamp    | nao         | Soft delete                        |

### Tabela: vendas

Registra as vendas realizadas.

| Campo       | Tipo           | Obrigatorio | Descricao                               |
|-------------|----------------|:-----------:|-----------------------------------------|
| id          | integer (PK)   | sim         | Identificador unico                     |
| cliente_id  | integer (FK)   | nao         | Referencia a tabela clientes (opcional) |
| user_id     | integer (FK)   | sim         | Vendedor que realizou a venda           |
| total       | decimal(10,2)  | sim         | Valor total (calculado, padrao: 0)      |
| observacoes | text           | nao         | Observacoes adicionais                  |
| created_at  | timestamp      | sim         | Data da venda                           |
| updated_at  | timestamp      | sim         | Data da ultima atualizacao              |

### Tabela: venda_items (Itens da Venda)

Detalha os produtos incluidos em cada venda.

| Campo          | Tipo           | Obrigatorio | Descricao                                  |
|----------------|----------------|:-----------:|--------------------------------------------|
| id             | integer (PK)   | sim         | Identificador unico                        |
| venda_id       | integer (FK)   | sim         | Referencia a tabela vendas (cascade delete)|
| item_id        | integer (FK)   | sim         | Referencia a tabela items                  |
| quantidade     | integer        | sim         | Quantidade vendida                         |
| preco_unitario | decimal(10,2)  | sim         | Preco unitario no momento da venda         |
| subtotal       | decimal(10,2)  | sim         | Subtotal (quantidade x preco_unitario)     |
| created_at     | timestamp      | sim         | Data de criacao                            |
| updated_at     | timestamp      | sim         | Data da ultima atualizacao                 |

### Tabela: logs (Auditoria)

Registra todas as acoes realizadas no sistema para fins de rastreabilidade.

| Campo            | Tipo         | Obrigatorio | Descricao                                           |
|------------------|--------------|:-----------:|-----------------------------------------------------|
| id               | integer (PK) | sim         | Identificador unico                                 |
| user_id          | integer (FK) | sim         | Usuario que realizou a acao                         |
| action_type      | varchar      | sim         | Tipo: login, logout, create, update, delete         |
| action_table     | varchar      | nao         | Tabela afetada (items, marcas, categorias, etc.)    |
| action_data      | json         | nao         | Dados da operacao (valores antes/depois)            |
| action_timestamp | timestamp    | sim         | Data e hora da acao                                 |

### Diagrama de Relacionamentos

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

### Codigo PlantUML - Diagrama Entidade-Relacionamento

O diagrama de modelo de dados pode ser gerado a partir do codigo PlantUML abaixo:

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

---

## Diagrama de Casos de Uso

O diagrama de casos de uso UML a seguir descreve as interacoes entre os quatro atores do sistema e suas respectivas funcionalidades. Os atores herdam permissoes conforme a hierarquia de cargos: o Administrador Principal herda todas as permissoes do Administrador, que por sua vez possui acesso exclusivo as funcionalidades administrativas.

### Atores

| Ator                    | Descricao                                                    |
|-------------------------|--------------------------------------------------------------|
| Administrador Principal | Primeiro usuario do sistema, acesso total e irrestrito       |
| Administrador           | Gerencia usuarios, visualiza logs e relatorios de vendas     |
| Gestor de Estoque       | Gerencia itens, marcas e categorias do inventario            |
| Vendedor                | Realiza vendas e gerencia clientes                           |

### Casos de Uso por Ator

**Todos os usuarios autenticados:**
- UC01 - Fazer login
- UC02 - Fazer logout
- UC03 - Visualizar dashboard
- UC04 - Editar perfil proprio
- UC05 - Alternar tema (claro/escuro)

**Gestor de Estoque:**
- UC06 - Cadastrar item
- UC07 - Editar item
- UC08 - Excluir item
- UC09 - Listar itens
- UC10 - Visualizar detalhes do item
- UC11 - Importar itens via Excel
- UC12 - Exportar itens para Excel
- UC13 - Baixar template de importacao
- UC14 - Cadastrar marca
- UC15 - Editar marca
- UC16 - Excluir marca
- UC17 - Listar marcas
- UC18 - Cadastrar categoria
- UC19 - Editar categoria
- UC20 - Excluir categoria
- UC21 - Listar categorias

**Vendedor:**
- UC22 - Registrar venda
- UC23 - Cadastrar cliente (na tela de venda)
- UC24 - Cadastrar cliente
- UC25 - Editar cliente
- UC26 - Excluir cliente
- UC27 - Listar clientes

**Administrador (inclui UC01-UC05):**
- UC28 - Cadastrar usuario
- UC29 - Editar usuario
- UC30 - Ativar/desativar usuario
- UC31 - Listar usuarios
- UC32 - Visualizar logs de auditoria
- UC33 - Visualizar detalhes do log
- UC34 - Visualizar relatorio de vendas
- UC35 - Visualizar detalhes da venda
- UC36 - Visualizar estatisticas do dashboard

**Administrador Principal (inclui todos os de Administrador):**
- UC37 - Realizar configuracao inicial (/setup)

### Codigos PlantUML

Os diagramas a seguir foram separados por ator para facilitar a visualizacao. Cada diagrama mostra apenas os casos de uso acessiveis por aquele ator.

#### Diagrama 1 - Gestor de Estoque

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

#### Diagrama 2 - Vendedor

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

#### Diagrama 3 - Administrador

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

#### Diagrama 4 - Administrador Principal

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

### Descricao dos Casos de Uso Principais

**UC06 - Cadastrar item:** O gestor de estoque acessa o modulo de itens e preenche os campos obrigatorios (nome e estoque) e opcionais (descricao, imagem, valor, marca e categorias). O sistema normaliza automaticamente o texto (maiusculas, sem acentos) e registra a acao no log de auditoria.

**UC11 - Importar itens via Excel:** O gestor faz upload de um arquivo .xlsx. O sistema exibe uma pre-visualizacao dos dados mapeados. Ao confirmar, itens com nomes ja existentes tem o estoque somado ao valor atual; itens novos sao criados. Um template de importacao pode ser baixado previamente.

**UC22 - Registrar venda:** O vendedor seleciona itens do estoque, define quantidades e opcionalmente associa um cliente. O sistema calcula o total automaticamente (soma dos subtotais), decrementa o estoque dos itens vendidos e registra a venda com todos os seus itens.

**UC37 - Realizar setup inicial:** Disponivel apenas quando nenhum usuario existe no banco de dados. Permite criar o primeiro Administrador Principal do sistema. Apos a criacao, a rota de setup torna-se inacessivel.
