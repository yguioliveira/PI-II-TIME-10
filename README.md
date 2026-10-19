# PI-II-TIME 10 — Sistema de Acompanhamento de Demandas de Desenvolvimento

Sistema para organizar demandas de desenvolvimento vinculadas a projetos, como tarefas, defeitos, melhorias e documentação. Desenvolvido no curso de Engenharia de Software, na disciplina de **Projeto Integrador II**.

O repositório reúne uma interface em HTML, CSS e JavaScript e uma API em Node.js, Express e TypeScript. A API permite autenticar usuários de teste, cadastrar e consultar demandas, registrar comentários e obter indicadores. Os dados são armazenados em memória.

## Funcionalidades

- Login por e-mail e senha, com retorno dos dados e do perfil do usuário;
- Consulta de usuários e projetos cadastrados;
- Cadastro de demandas com validação de campos, projeto, responsável e prazo;
- Listagem de demandas com filtros combinados, busca por título ou descrição e ordenação;
- Consulta dos detalhes de uma demanda;
- Consulta e registro de comentários com identificação do usuário e data/hora;
- Dashboard com contagens por status, prioridade e tipo, demandas críticas em aberto e próximas do prazo.

A interface contém telas de login, dashboard, listagem, cadastro, detalhes e edição. As páginas utilizam dados de exemplo e scripts de validação e interação local; as operações da API são acessadas separadamente por requisições HTTP.

## Tecnologias utilizadas

| Camada                   | Tecnologia                                             |
| ------------------------ | ------------------------------------------------------ |
| Frontend                 | HTML5, CSS3 e JavaScript                                |
| Backend                  | Node.js, Express e TypeScript                           |
| Compilação do backend    | TypeScript e tsc-watch                                  |
| Armazenamento            | Arrays em memória compartilhados pelas rotas            |
| Controle de versão       | Git                                                    |
| Repositório              | GitHub                                                 |
| Gerenciamento de tarefas | GitHub Projects                                        |

## Estrutura do repositório

```text
PI-II-TIME-10/
├── README.md
├── docs/
│   ├── arquitetura/
│   │   └── arquitetura.md      # Arquitetura do sistema
│   ├── design/
│   │   └── design              # Padrões visuais e identidade da interface
│   └── requisitos/
│       └── requisitos.md       # Requisitos funcionais, não funcionais e regras de negócio
│
├── backend/
│   ├── package.json
│   ├── package-lock.json
│   ├── tsconfig.json
│   └── src/
│       ├── index.ts            # Servidor Express e registro das rotas
│       ├── routes/             # Login, usuários, demandas, dashboard e detalhes
│       └── data/               # Usuários, projetos, demandas e comentários de teste
│
└── frontend/
    ├── css/                    # Estilos, um arquivo por tela
    ├── js/                     # Scripts de comportamento/validação, um arquivo por tela
    └── pages/                  # Telas da aplicação (login, dashboard, demandas...)
```

## Como executar o projeto

### Pré-requisitos

- [Node.js](https://nodejs.org/) em versão LTS
- npm (instalado junto com o Node.js)

### Backend

```bash
# entre na pasta do backend
cd backend

# instale as dependências
npm install

# compile o TypeScript e inicie o servidor em modo de desenvolvimento
npm start
```

O servidor escuta na porta `3000`. O comando `npm start` utiliza `tsc-watch` para compilar os arquivos de `src/` em `lib/`, executar `lib/index.js` e reiniciar o servidor após alterações compiladas com sucesso. Para encerrar, utilize `Ctrl+C` no terminal.

A pasta `lib/` é gerada pela compilação e não precisa ser versionada. Os arrays de teste são carregados na inicialização: demandas e comentários criados durante os testes são perdidos quando o servidor reinicia.

Para verificar o funcionamento, acesse [http://localhost:3000/usuarios](http://localhost:3000/usuarios). A API disponibiliza os caminhos listados na seção de rotas; a raiz `/` não possui uma página ou resposta de apresentação.

### Frontend

O frontend é composto por páginas HTML estáticas (sem processo de build). Para visualizá-lo, basta abrir os arquivos de `frontend/pages/` diretamente no navegador, começando por `login.html`, ou servi-los com uma extensão como o _Live Server_ do VS Code.

Os scripts validam os formulários e manipulam os elementos das páginas. O login redireciona após validar o formato dos campos; filtros, cancelamento, alterações de status e comentários atuam sobre o conteúdo exibido no navegador. Essas ações não enviam requisições ao backend, e o formulário de edição não grava alterações na API.

## Rotas da API

Todas as rotas abaixo usam a base `http://localhost:3000`. Para os POSTs, envie o corpo em JSON com o cabeçalho `Content-Type: application/json`.

| Tela ou área | Método | Rota | Comportamento |
| ------------ | ------ | ---- | ------------- |
| Login | POST | `/login` | Confere e-mail e senha; retorna dados e perfil sem senha |
| Usuários | GET | `/usuarios` | Lista os usuários de teste sem senhas |
| Dashboard | GET | `/dashboard` | Retorna totais, agrupamentos, críticas em aberto e próximas do prazo |
| Listagem | GET | `/demandas` | Lista demandas com filtros, busca e ordenação |
| Cadastro | POST | `/demandas` | Valida e cria uma demanda em memória |
| Projetos | GET | `/projetos` | Lista os projetos de teste |
| Detalhes | GET | `/demandas/:id` | Retorna os dados de uma demanda |
| Comentários | GET | `/demandas/:id/comentarios` | Lista os comentários vinculados à demanda |
| Comentários | POST | `/demandas/:id/comentarios` | Valida e registra um comentário com usuário e data/hora |

### Login e usuários de teste

| E-mail | Senha de teste | Perfil |
| ------ | -------------- | ------ |
| `admin@teste.com` | `123456` | Administrador |
| `lider@teste.com` | `123456` | Líder de Projeto |
| `membro@teste.com` | `123456` | Membro da Equipe |

Exemplo de corpo para `POST /login`:

```json
{
  "email": "admin@teste.com",
  "senha": "123456"
}
```

O login retorna `200` quando as credenciais conferem, `400` quando faltam campos obrigatórios no objeto JSON e `401` quando as credenciais são inválidas. A rota autentica usuários pré-cadastrados; ela não cria usuários nem emite uma sessão ou token de acesso.

Essas credenciais são destinadas aos testes diretos da API. A tela de login valida o formato de usuário/e-mail e exige uma senha com pelo menos oito caracteres, maiúscula, minúscula, número e caractere especial. Por isso, a senha de teste `123456` funciona na API, mas não passa pela validação da página.

### Filtros, busca e ordenação

`GET /demandas` aceita os filtros `status`, `prioridade`, `tipo`, `responsavel` e `projeto`, que podem ser combinados. A busca usa `busca` (ou `q`) e consulta título e descrição, desconsiderando maiúsculas e acentos.

A ordenação usa `ordenarPor` com `prioridade`, `dataCriacao`, `prazoFinalizacao` ou `status`. O parâmetro `direcao` aceita `asc` (padrão) ou `desc`.

Exemplos de caminhos para testar:

```text
/demandas?status=Aberta&prioridade=Alta
/demandas?busca=login
/demandas?ordenarPor=prioridade&direcao=desc
```

### Cadastro de demandas e comentários

`POST /demandas` exige `titulo`, `descricao`, `tipo`, `prioridade` e `projeto`. O projeto é informado pelo nome cadastrado. O campo opcional `responsavel` também usa o nome de um usuário existente e pode ser omitido ou enviado como texto vazio.

Os tipos aceitos são `Tarefa`, `Defeito`, `Melhoria` e `Documentação`; as prioridades são `Crítica`, `Alta`, `Média` e `Baixa`. O campo opcional `prazoFinalizacao` deve conter uma data existente no formato `AAAA-MM-DD`. O servidor define automaticamente o status `Aberta`, `dataCriacao` e `dataAtualizacao`, retornando `201` no sucesso ou `400` para dados inválidos.

`POST /demandas/:id/comentarios` recebe `texto` não vazio e `usuarioId` numérico de um usuário existente. O servidor vincula o comentário à demanda e registra a data/hora automaticamente. Retorna `201` no sucesso, `400` para dados inválidos e `404` quando a demanda não existe. As consultas de detalhes e comentários também retornam `404` para demandas inexistentes.

### Critérios do dashboard

- **Em aberto:** demandas com status `Aberta`, `Em andamento` ou `Em revisão`.
- **Críticas em aberto:** demandas em aberto com prioridade `Crítica`.
- **Próximas do prazo:** demandas em aberto com vencimento entre o dia atual e os próximos sete dias, incluindo os limites. O cálculo considera os dias em UTC.

## Testes da API

As requisições podem ser executadas no Thunder Client, Postman ou Insomnia, com o backend em execução. Consultas usam GET sem Body; login, cadastro e comentários usam POST com Body em JSON.

Para conferir o login, envie o exemplo de credenciais acima e verifique o retorno `200` sem senha. Remova o campo `senha` do JSON para obter `400`, ou informe uma senha incorreta para obter `401`. A consulta `GET /usuarios` retorna os três usuários sem suas senhas.

Para conferir o cadastro, envie os campos obrigatórios para `POST /demandas` e consulte a listagem em seguida. Para os comentários, utilize o ID de uma demanda existente no caminho e o ID numérico de um usuário no corpo. Os dados criados ficam disponíveis às demais rotas durante a execução do servidor.

O projeto não possui uma suíte automatizada configurada em `npm test`.

## Dados e comportamento

Os arquivos de `backend/src/data/` contêm três usuários, três projetos, dez demandas e cinco comentários como dados iniciais. As rotas compartilham esses arrays, portanto cadastros feitos pela API aparecem nas consultas e nos indicadores do dashboard. Reiniciar o servidor restaura os dados iniciais. Não há persistência em banco de dados.

Os perfis retornados pelo login são **Administrador**, **Líder de Projeto** e **Membro da Equipe**. As rotas não exigem sessão ou token e não aplicam restrições de acesso por perfil.

## Documentação

- [Requisitos do sistema](docs/requisitos/requisitos.md)
- [Arquitetura do sistema](docs/arquitetura/arquitetura.md)
- [Design da interface](docs/design/design)

## Equipe e contexto acadêmico

- Guilherme Lima de Oliveira
- Israel Vitor da Cunha
- Luca Meira Altoé
- Miguel Victor de Moraes Horcel
- Pedro Henrique de Oliveira Frigeri

**Curso:** Engenharia de Software

**Disciplina:** Projeto Integrador II

**Semestre:** 2º semestre de 2026

**Professora orientadora:** Renata Antonia Tadeu Arantes
