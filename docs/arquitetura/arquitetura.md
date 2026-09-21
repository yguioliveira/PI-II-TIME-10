# Arquitetura do Sistema

## 1. Visão Geral

O projeto consiste em um Sistema de Acompanhamento de Demandas de Desenvolvimento, desenvolvido no contexto do Projeto Integrador II.

A arquitetura do projeto foi organizada de forma modular, separando a camada de apresentação (frontend) da camada de aplicação (backend). No estado atual do repositório, já estão presentes o frontend completo, composto por páginas HTML, arquivos CSS específicos para cada tela e JavaScript para validações e comportamento das telas, e o início do backend, com um servidor Express básico.

A organização foi definida de forma a facilitar a evolução do sistema e a futura integração completa entre frontend, backend e o banco de dados previstos no escopo do projeto.

> **Observação sobre a linguagem do backend:** o escopo do projeto prevê o uso de TypeScript no backend. Como o conteúdo de TypeScript ainda não foi apresentado em sala pelo professor, a orientadora autorizou o desenvolvimento do backend em **JavaScript** nesta fase do projeto, com migração para TypeScript prevista para quando o conteúdo for lecionado.

---

## 2. Estrutura Atual do Projeto

A estrutura atualmente presente no repositório é:

```text
PI-II-TIME-10/
├── README.md
├── docs/
│   ├── arquitetura/
│   │   └── arquitetura.md
│   ├── design/
│   │   └── design.md
│   └── requisitos/
│       └── requisitos.md
│
├── backend/
│   ├── .gitignore
│   ├── package.json
│   ├── package-lock.json
│   └── src/
│       └── index.js
│
└── frontend/
    ├── css/
    │   ├── cadastro-demanda.css
    │   ├── dashboard.css
    │   ├── detalhes-demanda.css
    │   ├── edicao-demanda.css
    │   ├── listagem-demandas.css
    │   ├── login.css
    │   └── variaveis.css
    │
    ├── js/
    │   ├── cadastro-demanda.js
    │   ├── detalhes-demanda.js
    │   ├── edicao-demanda.js
    │   ├── listagem-demandas.js
    │   └── login.js
    │
    └── pages/
        ├── cadastro-demanda.html
        ├── dashboard.html
        ├── detalhes-demanda.html
        ├── edicao-demanda.html
        ├── listagem-demandas.html
        └── login.html
```

A pasta `frontend` concentra os arquivos responsáveis pela interface da aplicação, e a pasta `backend` concentra o início da API do sistema.

---

## 3. Camada de Apresentação

A camada de apresentação é composta por HTML5, CSS3 e JavaScript.

As páginas HTML representam as diferentes telas do sistema, enquanto os arquivos CSS são separados por tela, permitindo que cada interface possua suas próprias regras de apresentação.

### 3.1 Páginas

Atualmente, o frontend possui as seguintes páginas:

| Página               | Arquivo                  | Responsável        |
| -------------------- | ------------------------ | ------------------ |
| Login                | `login.html`             | Guilherme Oliveira |
| Dashboard            | `dashboard.html`         | Pedro Frigeri      |
| Cadastro de Demanda  | `cadastro-demanda.html`  | Miguel Horcel      |
| Listagem de Demandas | `listagem-demandas.html` | Luca Altoé         |
| Detalhes da Demanda  | `detalhes-demanda.html`  | Israel Cunha       |
| Edição de Demanda    | `edicao-demanda.html`    | Miguel Horcel      |

### 3.2 Estilos

Cada página possui um arquivo CSS correspondente:

- `login.css`
- `variaveis.css` (cores, sombras e arredondamentos reutilizáveis)
- `dashboard.css`
- `cadastro-demanda.css`
- `listagem-demandas.css`
- `detalhes-demanda.css`
- `edicao-demanda.css`

O arquivo `edicao-demanda.css` foi desenvolvido em conjunto por Guilherme Oliveira e Pedro Frigeri.
### 3.3 JavaScript

A pasta `frontend/js` reúne os arquivos responsáveis pelo comportamento das páginas. Cada tela possui seu próprio arquivo de script correspondente:

- `login.js` — realiza as validações da tela de login, verificando o preenchimento do e-mail e os requisitos definidos para a senha antes de permitir o acesso ao Dashboard;
- `cadastro-demanda.js` — comportamento e validações da tela de cadastro de demanda;
- `listagem-demandas.js` — comportamento da tela de listagem de demandas;
- `detalhes-demanda.js` — comportamento da tela de detalhes da demanda;
- `edicao-demanda.js` — comportamento da tela de edição de demanda.

---

## 4. Navegação entre as Telas

A navegação atual entre as páginas é realizada por meio de links HTML.

O fluxo principal da interface é organizado em torno do Dashboard e da área de Demandas.

Um fluxo simplificado é:

```text
Login
  ↓
Dashboard
  ↓
Listagem de Demandas
  ├──→ Cadastro de Demanda
  ├──→ Detalhes da Demanda
  └──→ Edição de Demanda
```

As páginas também possuem opções de retorno para a listagem e acesso ao Dashboard conforme a interface de cada tela.

---

## 5. Organização Visual

As páginas internas utilizam uma estrutura visual semelhante, composta principalmente por:

- Menu lateral;
- Área principal de conteúdo;
- Cabeçalhos;
- Cards e caixas de informações;
- Formulários;
- Botões e links de navegação.

A identidade visual atual utiliza uma interface escura, com tons de azul para elementos de destaque e componentes de navegação.

A padronização desses elementos facilita a identificação das diferentes telas como partes de uma mesma aplicação.

---

## 6. Arquitetura Prevista para o Sistema

O escopo do Projeto Integrador II determina que o sistema seja composto por frontend, backend e banco de dados.

A arquitetura prevista para a aplicação é:

```text
┌──────────────────────────┐
│        FRONTEND          │
│ HTML5 + CSS3 + JavaScript│
└────────────┬─────────────┘
             │
             │ Requisições HTTP
             ↓
┌──────────────────────────┐
│         BACKEND          │
│ Node.js + JavaScript     │
│ (TypeScript futuramente) │
│ Express                  │
└────────────┬─────────────┘
             │
             │ Acesso aos dados
             ↓
┌──────────────────────────┐
│      BANCO DE DADOS      │
│ MySQL ou Oracle          │
└──────────────────────────┘
```

No estado atual do repositório, o frontend está completo e o backend já possui sua estrutura inicial, com um servidor Express em funcionamento na porta 3000. A integração entre frontend e backend, as rotas da API e o banco de dados ainda serão implementados.

---

## 7. Backend

O backend será responsável por receber as requisições realizadas pelo frontend, processar as regras do sistema e realizar a comunicação com o banco de dados.

O escopo do projeto prevê que a API seja desenvolvida utilizando Node.js, TypeScript e Express. Nesta fase do projeto, o backend está sendo desenvolvido em **JavaScript**, conforme autorizado pela orientadora, já que o conteúdo de TypeScript ainda não foi apresentado em sala. A migração para TypeScript está prevista para uma etapa futura.

Atualmente, o backend possui:

- Estrutura inicial do projeto, com `package.json` e `package-lock.json`;
- Um servidor Express (`backend/src/index.js`), utilizando ES Modules (`"type": "module"`);
- Uma rota inicial (`GET /`), que responde com uma mensagem de boas-vindas;
- Escuta na porta `3000`.

A organização interna do backend (rotas, controllers, models, middlewares, etc.) será definida e documentada conforme as próximas funcionalidades forem implementadas.

---

## 8. Banco de Dados

O sistema deverá utilizar um banco de dados relacional.

As opções permitidas pelo escopo são:

- MySQL;
- Oracle.

O banco será utilizado para armazenar as informações dos usuários, projetos, demandas, comentários e histórico de alterações.

A estrutura definitiva das tabelas e relacionamentos será documentada na seção específica de banco de dados quando essa etapa for implementada.

---

## 9. Comunicação entre as Camadas

Após a implementação do backend, o frontend deverá realizar requisições para a API.

O fluxo esperado para uma operação será:

```text
Usuário
   ↓
Interface HTML/CSS/JavaScript
   ↓
Requisição para a API
   ↓
Backend / Express
   ↓
Regras de negócio
   ↓
Banco de dados
   ↓
Resposta da API
   ↓
Frontend
   ↓
Atualização da interface
```

Essa separação permite que a interface seja independente da lógica de negócio e do armazenamento dos dados.

---

## 10. Principais Responsabilidades das Camadas

### Frontend

Responsável por:

- Apresentar as informações ao usuário;
- Disponibilizar formulários;
- Permitir a navegação entre as telas;
- Apresentar demandas;
- Apresentar informações do Dashboard;
- Enviar e receber informações da API após sua implementação.

### Backend

Responsável por:

- Receber requisições;
- Validar dados;
- Aplicar regras de negócio;
- Controlar permissões;
- Gerenciar operações relacionadas às demandas;
- Comunicar-se com o banco de dados.

### Banco de Dados

Responsável por:

- Armazenar usuários;
- Armazenar projetos;
- Armazenar demandas;
- Armazenar comentários;
- Armazenar histórico de alterações;
- Preservar os registros das demandas, inclusive quando forem canceladas.

---

## 11. Regras de Negócio Relacionadas à Arquitetura

A arquitetura deverá permitir a implementação das principais regras definidas para as demandas.

Entre elas:

- Toda demanda deverá estar vinculada a um projeto;
- Uma demanda poderá possuir um responsável;
- Novas demandas deverão iniciar com status `Aberta`;
- Os status possíveis serão `Aberta`, `Em andamento`, `Em revisão`, `Concluída` e `Cancelada`;
- Uma demanda não poderá passar diretamente de `Em andamento` para `Concluída`;
- O histórico de alterações deverá ser preservado;
- Demandas não deverão ser excluídas fisicamente do banco de dados;
- O acesso às operações deverá respeitar o perfil do usuário.

---

## 12. Evolução da Arquitetura

A arquitetura atual representa a primeira etapa de desenvolvimento do sistema.

Conforme o projeto evoluir, deverão ser incorporados:

1. Evolução do backend em Node.js e Express (iniciado em JavaScript, com migração para TypeScript prevista);
2. Banco de dados relacional;
3. Comunicação entre frontend e API;
4. Autenticação de usuários;
5. Controle de permissões por perfil;
6. Persistência das demandas;
7. Comentários;
8. Histórico de alterações;
9. Filtros e buscas;
10. Validação de prazos utilizando API externa;
11. Integração dos dados reais com o Dashboard.

A documentação deverá ser atualizada conforme esses componentes forem implementados.

---

## 13. Tecnologias

| Componente               | Tecnologia      |
| ------------------------ | --------------- |
| Frontend                 | HTML5           |
| Estilos                  | CSS3            |
| Lógica da interface      | JavaScript      |
| Backend                  | Node.js         |
| Linguagem do backend     | JavaScript (TypeScript previsto futuramente) |
| Framework do backend     | Express         |
| Banco de dados           | MySQL ou Oracle |
| Controle de versão       | Git             |
| Repositório              | GitHub          |
| Gerenciamento de tarefas | GitHub Projects |

---

## 14. Estado Atual

No momento da elaboração desta documentação, o repositório contém:

- O frontend completo, com todas as telas principais da aplicação, seus respectivos estilos e os scripts de comportamento/validação de cada uma;
- O início do backend, com um servidor Express funcional (em JavaScript) escutando na porta 3000 e uma rota inicial.

A integração entre frontend e backend, as rotas da API relacionadas às demandas, o banco de dados e a migração do backend para TypeScript ainda estão previstas e não fazem parte do estado atual do repositório.

Este documento deverá ser atualizado à medida que novas camadas e funcionalidades forem implementadas.
