# Requisitos do Sistema

## 1. Visão Geral

O projeto consiste no desenvolvimento de um **Sistema de Acompanhamento de Demandas de Desenvolvimento**, destinado à organização e acompanhamento de tarefas, defeitos, melhorias e atividades de documentação relacionadas a projetos de software.

O sistema deverá permitir que diferentes projetos possuam diversas demandas associadas, possibilitando seu cadastro, consulta, atualização e acompanhamento durante todo o ciclo de vida.

O foco principal da aplicação será o gerenciamento das demandas, mantendo o histórico das alterações realizadas e permitindo diferentes níveis de acesso de acordo com o perfil do usuário.

---

## 2. Perfis de Usuário

O sistema deverá possuir autenticação e, no mínimo, três perfis de usuário:

### 2.1 Administrador

Possui acesso amplo ao sistema, podendo:

- Visualizar todos os projetos;
- Visualizar todos os usuários;
- Visualizar todas as demandas;
- Criar demandas;
- Editar demandas;
- Atribuir ou alterar responsáveis;
- Alterar prioridades;
- Alterar status;
- Cancelar demandas;
- Visualizar histórico de alterações;
- Visualizar comentários.

### 2.2 Líder de Projeto

Responsável pelo acompanhamento das demandas dos projetos aos quais está vinculado.

Pode:

- Visualizar os projetos aos quais está vinculado;
- Visualizar as demandas desses projetos;
- Criar demandas;
- Editar demandas dos projetos aos quais estiver vinculado;
- Atribuir ou alterar responsáveis;
- Alterar prioridades;
- Alterar status;
- Cancelar demandas;
- Visualizar histórico de alterações;
- Visualizar comentários.

### 2.3 Membro da Equipe

Representa o usuário responsável pela execução das demandas atribuídas a ele.

Pode:

- Visualizar os projetos aos quais está vinculado;
- Visualizar as demandas dos projetos aos quais está vinculado;
- Visualizar as demandas atribuídas a ele;
- Registrar comentários;
- Visualizar o histórico de alterações;
- Alterar o status de demandas atribuídas a ele de **Aberta** para **Em andamento**;
- Alterar o status de demandas atribuídas a ele de **Em andamento** para **Em revisão**.

O Membro da Equipe não poderá:

- Concluir demandas;
- Cancelar demandas;
- Alterar prioridades;
- Atribuir ou alterar responsáveis;
- Modificar informações estruturais do projeto.

---

# 3. Requisitos Funcionais

## RF01 — Autenticação

O sistema deverá permitir que os usuários realizem login para acessar as funcionalidades disponíveis de acordo com seu perfil de acesso.

## RF02 — Visualização de Projetos

O sistema deverá permitir a visualização dos projetos disponíveis para o usuário de acordo com suas permissões.

## RF03 — Cadastro de Demandas

O sistema deverá permitir o cadastro de novas demandas.

Cada demanda deverá possuir, no mínimo:

- Título;
- Descrição;
- Tipo;
- Prioridade;
- Status;
- Projeto associado;
- Responsável;
- Data de criação;
- Data da última atualização;
- Prazo de finalização.

O responsável poderá permanecer em branco no momento do cadastro.

Toda nova demanda deverá iniciar automaticamente com o status **Aberta**.

## RF04 — Listagem de Demandas

O sistema deverá permitir a listagem das demandas, apresentando, no mínimo:

- Título;
- Tipo;
- Prioridade;
- Status;
- Projeto;
- Responsável;
- Data de criação;
- Prazo de finalização.

## RF05 — Visualização de Detalhes

O sistema deverá permitir a visualização detalhada de uma demanda específica.

## RF06 — Edição de Demandas

O sistema deverá permitir a edição das informações de uma demanda conforme as permissões do usuário.

## RF07 — Atualização de Status

O sistema deverá permitir a alteração do status das demandas respeitando as permissões de cada perfil e as regras definidas para o ciclo de vida da demanda.

## RF08 — Cancelamento de Demandas

O sistema deverá permitir o cancelamento de demandas conforme as permissões do usuário.

Demandas não deverão ser excluídas fisicamente do banco de dados.

## RF09 — Comentários

O sistema deverá permitir o registro de comentários vinculados a uma demanda.

Cada comentário deverá armazenar:

- Demanda relacionada;
- Usuário responsável pelo comentário;
- Data;
- Horário do registro.

## RF10 — Histórico de Alterações

O sistema deverá registrar automaticamente alterações relevantes realizadas nas demandas.

O histórico deverá registrar, entre outros:

- Alterações de status;
- Alterações de responsável;
- Alterações de prioridade;
- Alterações do prazo de finalização;
- Cancelamento da demanda.

O histórico não deverá ser apagado, mesmo quando uma demanda for cancelada.

## RF11 — Filtros

O sistema deverá permitir a filtragem das demandas utilizando, no mínimo, dois critérios entre:

- Status;
- Prioridade;
- Tipo;
- Responsável;
- Projeto.

## RF12 — Busca

O sistema deverá permitir busca textual por:

- Título;
- Descrição da demanda.

## RF13 — Ordenação

O sistema deverá permitir a ordenação dos resultados por:

- Prioridade;
- Data de criação;
- Prazo de finalização;
- Status.

## RF14 — Dashboard

O sistema deverá possuir uma tela inicial de dashboard apresentando informações resumidas sobre as demandas.

O dashboard deverá apresentar, no mínimo:

- Total de demandas;
- Quantidade de demandas abertas;
- Quantidade de demandas em andamento;
- Quantidade de demandas em revisão;
- Quantidade de demandas concluídas;
- Quantidade de demandas canceladas;
- Quantidade de demandas por prioridade;
- Quantidade de demandas por tipo;
- Demandas críticas em aberto;
- Demandas próximas do prazo de finalização.

## RF15 — Validação de Prazo

O sistema deverá utilizar uma **API externa** para verificar se a data informada como prazo de finalização corresponde a um feriado nacional.

Caso a data seja um feriado nacional, o sistema deverá:

1. Apresentar uma mensagem de erro;
2. Impedir o cadastro ou atualização desse prazo.

---

# 4. Regras de Negócio

## RN01 — Tipos de Demanda

As demandas deverão possuir um dos seguintes tipos:

- Tarefa;
- Defeito;
- Melhoria;
- Documentação.

## RN02 — Prioridades

As demandas deverão possuir uma das seguintes prioridades:

- Crítica;
- Alta;
- Média;
- Baixa.

## RN03 — Status

As demandas deverão possuir um dos seguintes status:

- Aberta;
- Em andamento;
- Em revisão;
- Concluída;
- Cancelada.

## RN04 — Status Inicial

Toda demanda criada deverá iniciar com o status **Aberta**.

## RN05 — Fluxo de Status

O fluxo principal das demandas deverá seguir:

```text
Aberta
   ↓
Em andamento
   ↓
Em revisão
   ↓
Concluída
```

Também será permitido:

```text
Em revisão → Em andamento
```

E o cancelamento poderá ocorrer a partir de qualquer status, desde que a demanda ainda não esteja concluída.

## RN06 — Restrições de Transição

Uma demanda:

- Não poderá passar diretamente de **Em andamento** para **Concluída**;
- Não poderá retornar de **Em andamento** para **Aberta**;
- Deverá passar por **Em revisão** antes de ser concluída.

## RN07 — Permissões do Membro da Equipe

O Membro da Equipe poderá realizar somente as seguintes transições:

```text
Aberta → Em andamento
Em andamento → Em revisão
```

As demais transições deverão ser realizadas pelo Líder de Projeto ou Administrador.

## RN08 — Exclusão de Demandas

Não deverá ocorrer exclusão física de demandas no banco de dados.

Quando uma demanda não for mais necessária, deverá ser alterada para o status **Cancelada**.

## RN09 — Data de Criação

A data de criação deverá ser registrada automaticamente no momento do cadastro da demanda.

## RN10 — Última Atualização

A data da última atualização deverá ser modificada automaticamente sempre que alguma informação relevante da demanda for alterada.

## RN11 — Prazo de Finalização

O prazo de finalização deverá indicar a data prevista para conclusão da demanda.

O prazo poderá ser definido no momento da criação ou posteriormente.

---

# 5. Requisitos Não Funcionais

## RNF01 — Frontend

O frontend deverá utilizar:

- HTML5;
- CSS3;
- JavaScript.

O Bootstrap poderá ser utilizado de maneira opcional.

## RNF02 — Backend

O backend deverá utilizar:

- Node.js;
- TypeScript;
- Express.

> **Observação:** por orientação da professora responsável, enquanto o conteúdo de TypeScript ainda não tiver sido lecionado, o backend poderá ser desenvolvido em **JavaScript**, com migração para TypeScript prevista para quando o conteúdo for apresentado em sala.

## RNF03 — Banco de Dados

O sistema deverá utilizar um banco de dados relacional.

Os SGBDs permitidos pelo projeto são:

- MySQL;
- Oracle.

## RNF04 — Controle de Versão

O código-fonte deverá ser armazenado no GitHub e deverá utilizar Git para controle de versão.

## RNF05 — Gerenciamento de Tarefas

As tarefas do projeto deverão ser organizadas utilizando o **GitHub Projects**.

## RNF06 — Autoria dos Artefatos

Os arquivos de código deverão possuir a identificação do autor exclusivo do artefato no topo do arquivo.

A individualidade da produção dos integrantes deverá ser preservada.

## RNF07 — Documentação

O projeto deverá possuir um arquivo `README.md` na raiz do repositório contendo as informações necessárias para compreender e executar o sistema.

---

# 6. Entidades Principais

A demanda é a principal entidade do sistema.

Cada demanda deverá:

- Estar obrigatoriamente vinculada a um projeto;
- Poder possuir um usuário responsável;
- Possuir informações de identificação;
- Possuir tipo, prioridade e status;
- Possuir datas de criação, atualização e prazo;
- Poder possuir comentários;
- Possuir histórico de alterações.

As demais entidades envolvidas no sistema incluem:

- Usuários;
- Projetos;
- Comentários;
- Histórico de alterações.

---

# 7. Funcionalidades Obrigatórias

O sistema deverá implementar, no mínimo:

- Autenticação;
- Cadastro de demandas;
- Listagem de demandas;
- Visualização de detalhes;
- Edição de demandas;
- Atualização de status;
- Cancelamento de demandas;
- Comentários;
- Histórico de alterações;
- Filtros;
- Busca textual;
- Ordenação;
- Dashboard;
- Validação de prazo utilizando API externa.

---

# 8. Tecnologias Obrigatórias

| Camada                   | Tecnologia                    |
| ------------------------ | ----------------------------- |
| Frontend                 | HTML5, CSS3 e JavaScript      |
| Backend                  | Node.js e Express (JavaScript por ora; TypeScript previsto futuramente) |
| Banco de Dados           | MySQL ou Oracle               |
| Controle de versão       | Git                           |
| Repositório              | GitHub                        |
| Gerenciamento de tarefas | GitHub Projects               |

---

# 9. Observações

Os cadastros de projetos e usuários poderão ser previamente inseridos no banco de dados. Não é obrigatório desenvolver telas completas de cadastro, edição e exclusão dessas entidades.

O foco principal do sistema deverá permanecer no **gerenciamento das demandas**, mantendo seus registros e histórico de alterações durante todo o ciclo de vida.
