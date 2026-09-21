# PI-II-TIME 10 — Sistema de Acompanhamento de Demandas de Desenvolvimento

Sistema de acompanhamento de demandas de desenvolvimento, desenvolvido como componente curricular do **Projeto Integrador 2**, do curso de Engenharia de Software.

O sistema é inspirado em ferramentas utilizadas por equipes de tecnologia para organizar tarefas, defeitos ("bugs") e melhorias de um software. Ele permite o cadastro, a consulta, a atualização e o acompanhamento de demandas vinculadas a projetos, mantendo o histórico de alterações e respeitando diferentes níveis de acesso conforme o perfil do usuário.

## Integrantes

- Guilherme Lima de Oliveira
- Israel Vitor da Cunha
- Luca Meira Altoé
- Miguel Victor de Moraes Horcel
- Pedro Henrique de Oliveira Frigeri

## Curso

Engenharia de Software

## Disciplina

Projeto Integrador II

## Semestre

2º Semestre de 2026

## Professora Orientadora

Renata Antonia Tadeu Arantes

---

## Sobre o projeto

O sistema permite que diferentes projetos possuam diversas demandas associadas. Cada demanda pode representar uma tarefa, um defeito, uma melhoria ou uma atividade de documentação, e possui título, descrição, tipo, prioridade, status, projeto associado, responsável, datas de criação/atualização e prazo de finalização.

O sistema conta com três perfis de usuário — **Administrador**, **Líder de Projeto** e **Membro da Equipe** —, cada um com permissões específicas sobre a visualização, criação, edição, atribuição, alteração de status e cancelamento de demandas.

Entre as funcionalidades principais estão: autenticação, cadastro e listagem de demandas, visualização de detalhes, edição, atualização de status seguindo um fluxo definido, cancelamento (sem exclusão física dos registros), comentários, histórico de alterações, filtros, busca textual, ordenação e um dashboard com indicadores resumidos.

Mais detalhes sobre requisitos funcionais, regras de negócio e o fluxo de status das demandas estão documentados em [`docs/requisitos/requisitos.md`](docs/requisitos/requisitos.md).

## Tecnologias utilizadas

| Camada                   | Tecnologia                                                                                      |
| ------------------------ | ----------------------------------------------------------------------------------------------- |
| Frontend                 | HTML5, CSS3 e JavaScript                                                                        |
| Backend                  | Node.js e Express, em JavaScript _(TypeScript será adotado assim que o conteúdo for lecionado)_ |
| Banco de dados           | MySQL ou Oracle _(a ser integrado nas próximas etapas)_                                         |
| Controle de versão       | Git                                                                                             |
| Repositório              | GitHub                                                                                          |
| Gerenciamento de tarefas | GitHub Projects                                                                                 |

> **Nota:** o escopo do projeto prevê o uso de TypeScript no backend. Como esse conteúdo ainda não foi apresentado em sala pelo professor, a orientadora autorizou o uso de JavaScript nesta fase, com migração para TypeScript prevista para uma etapa futura.

## Estrutura do repositório

```text
PI-II-TIME-10/
├── README.md
├── docs/
│   ├── arquitetura/
│   │   └── arquitetura.md      # Arquitetura do sistema
│   ├── design/
│   │   └── design.md           # Padrões visuais e identidade da interface
│   └── requisitos/
│       └── requisitos.md       # Requisitos funcionais, não funcionais e regras de negócio
│
├── backend/
│   ├── package.json
│   └── src/
│       └── index.js            # Servidor Express
│
└── frontend/
    ├── css/                    # Estilos, um arquivo por tela
    ├── js/                     # Scripts de comportamento/validação, um arquivo por tela
    └── pages/                  # Telas da aplicação (login, dashboard, demandas...)
```

Documentação adicional:

- [Arquitetura do sistema](docs/arquitetura/arquitetura.md)
- [Design da interface](docs/design/design.md)
- [Requisitos do sistema](docs/requisitos/requisitos.md)

## Como executar o projeto

### Pré-requisitos

- [Node.js](https://nodejs.org/) (versão LTS mais recente)
- npm (instalado junto com o Node.js)

### Backend

```bash
# entre na pasta do backend
cd backend

# instale as dependências
npm install

# inicie o servidor
node src/index.js
```

O servidor sobe por padrão em `http://localhost:3000`.

### Frontend

O frontend é composto por páginas HTML estáticas (sem processo de build). Para visualizá-lo, basta abrir os arquivos de `frontend/pages/` diretamente no navegador, começando por `login.html`, ou servi-los com uma extensão como o _Live Server_ do VS Code.

> A integração entre frontend e backend (chamadas à API) ainda está em desenvolvimento e será documentada aqui conforme for implementada.

## Status atual do desenvolvimento

- ✅ Frontend com as telas principais da aplicação (login, dashboard, cadastro, listagem, detalhes e edição de demandas);
- ✅ Estrutura inicial do backend, com servidor Express funcional;
- ⏳ Integração entre frontend e backend;
- ⏳ Persistência em banco de dados relacional;
- ⏳ Regras de negócio, autenticação, permissões por perfil, filtros, busca e dashboard com dados reais.
