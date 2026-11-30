# PI-II-TIME 10 — Sistema de Acompanhamento de Demandas de Desenvolvimento

Sistema para organizar demandas de desenvolvimento vinculadas a projetos, como tarefas, defeitos, melhorias e documentação. Desenvolvido no curso de Engenharia de Software, na disciplina de **Projeto Integrador II**.

O repositório reúne uma interface em HTML, CSS e JavaScript e uma API em Node.js, Express e TypeScript. Login, usuários, projetos, dashboard, listagem, cadastro, edição e detalhes consultam o Oracle. A integração de comentários e mudança de status também usa o Oracle; veja as limitações abaixo.

## Funcionalidades

- Login por e-mail e senha, com retorno dos dados e do perfil do usuário;
- Consulta de usuários e projetos cadastrados;
- Cadastro de demandas com validação de campos, projeto, responsável e prazo;
- Listagem de demandas com filtros combinados, busca por título ou descrição e ordenação;
- Consulta dos detalhes de uma demanda;
- Consulta e registro de comentários com identificação do usuário e data/hora;
- Dashboard com contagens por status, prioridade e tipo, demandas críticas em aberto e próximas do prazo.

A interface contém telas de login, dashboard, listagem, detalhes e formulários de demanda em modal na listagem. O cadastro e a edição usam a API e persistem no Oracle.

## Tecnologias utilizadas

| Camada                   | Tecnologia                                             |
| ------------------------ | ------------------------------------------------------ |
| Frontend                 | HTML5, CSS3 e JavaScript                                |
| Backend                  | Node.js, Express e TypeScript                           |
| Compilação do backend    | TypeScript e tsc-watch                                  |
| Armazenamento            | Oracle                                                  |
| Verificação de senhas    | bcryptjs, com hash na coluna senha_hash                  |
| Configuração local       | dotenv e arquivo .env ignorado pelo Git                  |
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
│   ├── oracle/
│   │   ├── 01-criar-tabelas.sql
│   │   └── 02-inserir-dados-teste.sql
│   └── requisitos/
│       └── requisitos.md       # Requisitos funcionais, não funcionais e regras de negócio
│
├── backend/
│   ├── package.json
│   ├── package-lock.json
│   ├── tsconfig.json
│   ├── .env.example            # Modelo de configuração sem credenciais
│   ├── scripts/
│   │   └── gerar-hash.cjs      # Geração de hash para cadastro manual
│   └── src/
│       ├── index.ts            # Servidor Express e registro das rotas
│       ├── database.ts         # Conexão Oracle com variáveis de ambiente
│       ├── routes/             # Login, usuários, demandas, dashboard e detalhes
│       └── data/               # Tipos usados pelas rotas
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
- Acesso a um esquema Oracle (rede da faculdade ou VPN, se necessário)

### Preparar o banco

No SQL Developer, conecte-se a um **esquema de teste vazio** com permissão para criar tabelas. Execute como script (F5), na ordem:

1. [Criar as tabelas](docs/oracle/01-criar-tabelas.sql): perfis, usuários, projetos, participações, demandas, comentários e histórico.
2. [Inserir os dados fictícios](docs/oracle/02-inserir-dados-teste.sql): três perfis, seis usuários (um inativo) e dois projetos. Cada líder e cada membro tem vínculo com somente um projeto. Em um esquema novo, a carga cria cinco demandas (IDs 1 a 5), três no Portal e duas no Suporte, uma em cada status. Há duas críticas, das quais uma está em aberto. O primeiro cadastro adicional pela interface recebe o ID 6 se nenhuma outra inserção consumir o número. Execute a carga apenas uma vez no esquema novo.

Execute cada script uma vez. Eles não apagam dados existentes. Se o seu esquema já estiver preparado, não rode os scripts novamente.

### Backend

```bash
# entre na pasta do backend
cd backend

# instale as dependências
npm ci

# apenas na primeira configuração: copie o modelo e preencha as credenciais
cp .env.example .env

# compile o TypeScript e inicie o servidor em modo de desenvolvimento
npm start
```

O servidor escuta na porta `3000`. O comando `npm start` utiliza `tsc-watch` para compilar os arquivos de `src/` em `lib/`, executar `lib/index.js` e reiniciar o servidor após alterações compiladas com sucesso. Para encerrar, utilize `Ctrl+C` no terminal.

Antes de iniciar, preencha ORACLE_USER, ORACLE_PASSWORD e ORACLE_CONNECT_STRING em backend/.env.
Não sobrescreva um .env já configurado e não publique suas credenciais no GitHub.
Cada integrante configura seu próprio arquivo.

A pasta `lib/` é gerada pela compilação e não precisa ser versionada. Os registros gravados no Oracle continuam disponíveis depois que o servidor reinicia.

Para verificar o funcionamento, acesse [http://localhost:3000/usuarios](http://localhost:3000/usuarios). A API disponibiliza os caminhos listados na seção de rotas; a raiz `/` não possui uma página ou resposta de apresentação.

### Frontend

O Express também serve o frontend, que não exige build. Com o backend rodando, abra [http://localhost:3000/pages/login.html](http://localhost:3000/pages/login.html). Esse endereço mantém a tela e a API na mesma origem para a chamada POST /login.

O login valida os campos, envia e-mail e senha à API e só redireciona após resposta de sucesso do Oracle. A listagem permite abrir um modal para cadastrar ou editar uma demanda.

## Rotas da API

Todas as rotas abaixo usam a base `http://localhost:3000`. Para os POSTs, envie o corpo em JSON com o cabeçalho `Content-Type: application/json`.

| Tela ou área | Método | Rota | Comportamento |
| ------------ | ------ | ---- | ------------- |
| Login | POST | `/login` | Confere e-mail e senha; retorna dados e perfil sem senha |
| Usuários | GET | `/usuarios` | Lista usuários ativos do Oracle sem senhas |
| Dashboard | GET | `/dashboard` | Retorna totais, agrupamentos, críticas em aberto e próximas do prazo |
| Listagem | GET | `/demandas` | Lista demandas com filtros, busca e ordenação |
| Cadastro | POST | `/demandas` | Valida prazo com BrasilAPI e cria a demanda no Oracle |
| Projetos | GET | `/projetos` | Lista projetos do Oracle |
| Detalhes e edição | GET | `/demandas/:id` | Retorna os dados de uma demanda do Oracle |
| Edição | PUT | `/demandas/:id` | Valida prazo com BrasilAPI e atualiza a demanda no Oracle |
| Status | PATCH | `/demandas/:id/status` | Atualiza o status no Oracle; as regras do ciclo de vida ainda estão incompletas |
| Comentários | GET | `/demandas/:id/comentarios` | Lista os comentários vinculados à demanda |
| Comentários | POST | `/demandas/:id/comentarios` | Valida e registra um comentário com usuário e data/hora |

### Login com Oracle

### Contas de demonstração

Após executar a carga inicial do Oracle e iniciar o sistema, use uma das contas abaixo na tela de login.

| Nome | E-mail | Perfil | Projetos da demonstração |
| --- | --- | --- | --- |
| Ana Martins | `admin.demo@pi.example` | Administradora | Portal Acadêmico e Central de Suporte |
| Bruno Costa | `lider.demo@pi.example` | Líder | Portal Acadêmico |
| Camila Souza | `membro.demo@pi.example` | Membro | Portal Acadêmico |
| Elisa Rocha | `lider.suporte.demo@pi.example` | Líder | Central de Suporte |
| Felipe Alves | `membro.suporte.demo@pi.example` | Membro | Central de Suporte |
| Diego Lima | `inativo.demo@pi.example` | Membro inativo | Acesso bloqueado |

**Senha padrão das contas de demonstração:** `DemoPI@2026`. Use essa senha apenas no ambiente de teste. O login de Diego deve ser recusado mesmo com a senha correta.

O SQL contém apenas os hashes, e a senha de conexão do Oracle continua fora do Git. Para gerar o hash de outras contas, use o [script de geração de hash](backend/scripts/gerar-hash.cjs).

Exemplo de corpo para `POST /login`:

```json
{
  "email": "email-cadastrado-no-oracle@example.com",
  "senha": "senha-original-do-usuario"
}
```

O login retorna `200` quando as credenciais conferem e o usuário está ativo, `400` para entrada inválida, `401` para credenciais inválidas ou usuário inativo e `503` quando a consulta ao banco falha. A resposta de sucesso contém id, nome, email e perfil, sem senha ou hash, e inicia a sessão.

A tela aceita e-mail e exige uma senha com pelo menos oito caracteres, maiúscula, minúscula, número e caractere especial. O gerador de hash aplica esses requisitos e o limite de 72 bytes do bcrypt.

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

Os tipos aceitos são `Tarefa`, `Defeito`, `Melhoria` e `Documentação`; as prioridades são `Crítica`, `Alta`, `Média` e `Baixa`. O campo opcional `prazoFinalizacao` deve conter uma data existente no formato `AAAA-MM-DD` e não pode ser feriado nacional. A validação consulta BrasilAPI no backend. O servidor define automaticamente o status `Aberta`, `dataCriacao` e `dataAtualizacao`, retornando `201` no cadastro ou `400` para dados inválidos. O PUT exige os mesmos campos editáveis, permite deixar prazo e responsável vazios e atualiza `dataAtualizacao`.

`POST /demandas/:id/comentarios` recebe `texto` não vazio e `usuarioId` numérico de um usuário existente. O servidor vincula o comentário à demanda e registra a data/hora automaticamente. Retorna `201` no sucesso, `400` para dados inválidos e `404` quando a demanda não existe. As consultas de detalhes e comentários também retornam `404` para demandas inexistentes.

### Critérios do dashboard

- **Em aberto:** demandas com status `Aberta`, `Em andamento` ou `Em revisão`.
- **Críticas em aberto:** demandas em aberto com prioridade `Crítica`.
- **Próximas do prazo:** demandas em aberto com vencimento entre o dia atual e os próximos sete dias, incluindo os limites. O cálculo considera os dias em UTC.

## Testes da API

As requisições podem ser executadas no Thunder Client, Postman ou Insomnia, com o backend em execução. Consultas usam GET sem Body; login, cadastro e comentários usam POST com Body em JSON.

Para conferir o login, substitua os valores do exemplo por uma conta ativa do Oracle e verifique o retorno `200` sem senha. Remova o campo `senha` para obter `400`, informe uma senha incorreta para obter `401` ou teste a indisponibilidade do banco para obter `503`. A consulta `GET /usuarios` retorna os usuários ativos do Oracle.

Para conferir o cadastro e a edição, envie os campos ao Oracle por `POST /demandas` ou `PUT /demandas/:id`. A validação de feriados requer conexão externa com BrasilAPI. Para os comentários, utilize o ID de uma demanda existente no caminho e o ID numérico de um usuário no corpo.

O projeto não possui uma suíte automatizada configurada em `npm test`.

## Dados e comportamento

A dashboard e os formulários usam os dados do Oracle. A modelagem define `COMENTARIO.TEXTO` e `COMENTARIO.DATA_HORA`. Se Detalhes retornar `503` nos comentários, confira se a revisão do backend usa essas colunas na leitura e na gravação; versões com `TEXTO_COMENTARIO` e `DATA_COMENTARIO` são incompatíveis com o script de criação deste guia.

O perfil retornado pelo login vem da tabela PERFIL. As páginas internas e as rotas de negócio exigem uma sessão válida. Após o login, o navegador recebe um cookie HttpOnly; para testar a API em um cliente HTTP, mantenha os cookies entre requisições. O botão Sair envia `POST /logout` e encerra a sessão no servidor. A sessão expira em oito horas e é perdida quando o backend reinicia.

## Próximas integrações

- Validar as permissões de Administrador, Líder de Projeto e Membro com usuários vinculados a projetos diferentes.
- Completar as regras de transição e cancelamento e registrar automaticamente o histórico de alterações.
- Validar os fluxos completos de demandas, comentários, indicadores e permissões.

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
