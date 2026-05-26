# Metodologia

O desenvolvimento do sistema seguiu uma abordagem estruturada, dividida em etapas sequenciais que partiram da concepcao da ideia ate a implementacao final com auxilio de inteligencia artificial.

## Concepcao e Identificacao do Problema

A ideia do sistema surgiu a partir da observacao de que muitos pequenos comercios ainda operam sem ferramentas digitais para controle de estoque e registro de vendas, dependendo de anotacoes manuais ou planilhas avulsas. A proposta foi desenvolver uma solucao simples, local e de baixo custo que nao exigisse infraestrutura em nuvem nem conhecimentos tecnicos avancados por parte do usuario final. O foco inicial foi definido em dois eixos: gestao de estoque (cadastro de produtos, marcas e categorias) e registro de vendas (controle de clientes e transacoes).

## Levantamento de Requisitos

### Requisitos Funcionais

| ID   | Requisito                                                                 |
|------|---------------------------------------------------------------------------|
| RF01 | O sistema deve permitir a configuracao inicial com criacao do primeiro administrador |
| RF02 | O sistema deve permitir o cadastro, edicao, exclusao e listagem de usuarios com diferentes cargos |
| RF03 | O sistema deve implementar hierarquia de permissoes (Admin Principal, Administrador, Gestor de Estoque, Vendedor) |
| RF04 | O sistema deve permitir ativar e desativar usuarios                       |
| RF05 | O sistema deve permitir o cadastro, edicao, exclusao e listagem de itens (produtos) |
| RF06 | O sistema deve permitir o cadastro, edicao, exclusao e listagem de marcas |
| RF07 | O sistema deve permitir o cadastro, edicao, exclusao e listagem de categorias |
| RF08 | O sistema deve permitir associar marcas a categorias e itens a categorias (N:M) |
| RF09 | O sistema deve permitir a importacao de itens em lote via arquivo Excel (.xlsx) |
| RF10 | O sistema deve permitir a exportacao de itens para arquivo Excel          |
| RF11 | O sistema deve somar o estoque de itens ja existentes ao importar, sem duplicar registros |
| RF12 | O sistema deve permitir o cadastro, edicao, exclusao e listagem de clientes |
| RF13 | O sistema deve permitir o registro de vendas com selecao de itens e calculo automatico do total |
| RF14 | O sistema deve decrementar automaticamente o estoque dos itens vendidos   |
| RF15 | O sistema deve registrar automaticamente todas as acoes (create, update, delete, login, logout) em log de auditoria |
| RF16 | O sistema deve permitir a visualizacao de logs de auditoria e relatorios de vendas pelo administrador |
| RF17 | O sistema deve normalizar automaticamente os textos (maiusculas e remocao de acentos) |
| RF18 | O sistema deve oferecer alternancia entre tema claro e escuro             |
| RF19 | O sistema deve exibir um painel estatistico (dashboard) para o administrador |

### Requisitos Nao Funcionais

| ID    | Requisito                                                                |
|-------|--------------------------------------------------------------------------|
| RNF01 | O sistema deve funcionar inteiramente em ambiente local, sem necessidade de conexao com a internet |
| RNF02 | O sistema deve utilizar banco de dados SQLite, eliminando a necessidade de um servidor de banco de dados separado |
| RNF03 | O sistema deve ser acessado via navegador web (interface responsiva)      |
| RNF04 | O sistema deve garantir que senhas sejam armazenadas com criptografia (bcrypt) |
| RNF05 | O sistema deve implementar exclusao logica (soft delete) para preservar a integridade referencial dos dados |
| RNF06 | O sistema deve ser executavel com requisitos minimos: PHP 8.4+, Node.js 18+ e Composer 2.x |
| RNF07 | O sistema deve responder as interacoes do usuario sem recarregamento completo da pagina (SPA via Inertia.js) |
| RNF08 | O sistema deve restringir o acesso as funcionalidades conforme o cargo do usuario autenticado |

## Modelagem de Dados

A modelagem de dados foi conduzida em tres etapas progressivas:

### Modelo Conceitual

Na primeira etapa foi elaborado o modelo conceitual, identificando as entidades principais do dominio e seus relacionamentos de forma abstrata, sem considerar detalhes tecnicos de implementacao. As entidades identificadas foram: Usuario, Item, Marca, Categoria, Cliente, Venda, Item da Venda e Log. Os relacionamentos de alto nivel foram mapeados:

- Um Usuario pode criar varios Itens, Marcas, Categorias e Clientes
- Um Usuario (vendedor) pode realizar varias Vendas
- Uma Marca pode estar associada a varias Categorias e vice-versa
- Um Item pertence a uma Marca e pode estar em varias Categorias
- Uma Venda pertence a um Cliente e contem varios Itens da Venda
- Todas as acoes geram registros de Log

<!-- Inserir aqui a Figura X: Diagrama Conceitual do Modelo de Dados -->

### Modelo Logico

A partir do modelo conceitual, foi elaborado o modelo logico, definindo as tabelas, atributos, tipos de dados, chaves primarias e chaves estrangeiras. Nesta etapa foram criadas as tabelas intermediarias (pivots) para resolver os relacionamentos muitos-para-muitos:

- **marca_categoria**: resolve o relacionamento N:M entre marcas e categorias
- **item_categoria**: resolve o relacionamento N:M entre itens e categorias

Os campos de auditoria (created_by, updated_by, created_at, updated_at) e os campos de exclusao logica (deleted_at) foram adicionados as entidades pertinentes.

<!-- Inserir aqui a Figura X: Diagrama Logico do Modelo de Dados -->

### Normalizacao

O modelo logico foi submetido ao processo de normalizacao para garantir a integridade e a eliminacao de redundancias:

- **Primeira Forma Normal (1FN)**: todos os atributos contem valores atomicos. Campos que poderiam armazenar multiplos valores (como categorias de um item) foram resolvidos com tabelas associativas.
- **Segunda Forma Normal (2FN)**: todos os atributos nao-chave dependem integralmente da chave primaria. As tabelas pivot utilizam chaves compostas (marca_id + categoria_id, item_id + categoria_id).
- **Terceira Forma Normal (3FN)**: nao existem dependencias transitivas. O campo subtotal em venda_items, embora derivavel (quantidade x preco_unitario), foi mantido por decisao de projeto para preservar o valor historico no momento da venda e evitar recalculos.

## Desenvolvimento com Assistencia de IA

Apos a conclusao da modelagem, o desenvolvimento do sistema foi conduzido com auxilio de ferramentas de inteligencia artificial generativa. A IA foi utilizada como ferramenta de apoio na codificacao, auxiliando na:

- Geracao de codigo boilerplate (controllers, migrations, models, componentes React)
- Implementacao das regras de negocio definidas nos requisitos funcionais
- Configuracao da autenticacao e do sistema de permissoes por cargo
- Desenvolvimento dos componentes de interface com React e Tailwind CSS
- Implementacao da logica de importacao/exportacao de planilhas Excel

O papel do desenvolvedor concentrou-se na definicao da arquitetura, nas decisoes de projeto, na validacao do codigo gerado e nos testes de funcionamento. A IA atuou como aceleradora do processo de desenvolvimento, nao como substituta da tomada de decisao tecnica.

### Stack Tecnologica Utilizada

| Camada   | Tecnologia         | Versao | Finalidade                                    |
|----------|---------------------|--------|-----------------------------------------------|
| Backend  | PHP                 | 8.4+   | Linguagem do servidor                         |
| Backend  | Laravel             | 12.x   | Framework MVC                                 |
| Backend  | Inertia.js          | 2.x    | Ponte entre backend e frontend (sem API REST) |
| Backend  | Laravel Breeze      | 2.x    | Scaffolding de autenticacao                   |
| Backend  | Sanctum             | 4.x    | Gerenciamento de sessao                       |
| Backend  | PhpSpreadsheet      | 5.x    | Importacao e exportacao de arquivos Excel      |
| Frontend | React               | 18.x   | Biblioteca de interface                       |
| Frontend | Tailwind CSS        | 4.x    | Framework de estilizacao                      |
| Frontend | Vite                | 7.x    | Empacotador de assets                         |
| Banco    | SQLite              | -      | Banco de dados local                          |
| Rotas    | Ziggy               | 2.x    | Rotas nomeadas do Laravel acessiveis no React |
