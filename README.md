<p align="center">
  <img src="docs/assets/banner.webp" width="100%" alt="Gerenciador de Demandas: login com sessão, permissões por perfil e prazos atrasados à vista, sobre Oracle. Projeto Integrador II, em equipe.">
</p>

# Acompanhamento de demandas de desenvolvimento

Aplicação web para organizar tarefas, defeitos, melhorias e documentação de projetos de software. Foi desenvolvida em equipe no **Projeto Integrador II** de Engenharia de Software da PUC-Campinas.

[Funcionalidades](#funcionalidades) · [Minha contribuição](#minha-contribuição) · [Arquitetura](#arquitetura) · [Executar](#como-executar-o-projeto) · [Equipe](#equipe-e-contexto-acadêmico)

## O problema

Em um time com mais de um projeto, é preciso saber o que está aberto, quem responde por cada item, o que é crítico e o que já passou do prazo, sem que qualquer pessoa veja ou altere tudo.

## Funcionalidades

- Login com e-mail e senha, sessão no servidor e logout;
- Permissões por perfil: administradora, líder de projeto e membro;
- Cadastro e edição de demandas, com validação de prazo contra feriados nacionais (BrasilAPI);
- Listagem com filtros combinados, busca e ordenação;
- Mudança de status com histórico e comentários por demanda;
- Dashboard com gráficos de status, prazos, prioridade, tipo e projeto, que abrem a listagem filtrada, além das demandas críticas, atrasadas e próximas do prazo.

<img src="docs/assets/dashboard.webp" width="100%" alt="Dashboard com gráficos de cinco demandas fictícias: status, prazos, prioridade, tipo e projeto.">

<table>
<tr>
<td width="50%"><img src="docs/assets/login.webp" width="100%" alt="Tela de login dividida entre a apresentação do sistema e o formulário de acesso."></td>
<td width="50%"><img src="docs/assets/detalhes.webp" width="100%" alt="Detalhes de uma demanda crítica, com responsável, prazo atrasado e mudança de status."></td>
</tr>
<tr>
<td align="center"><sub>Login com validação no navegador e no servidor</sub></td>
<td align="center"><sub>Detalhes, status e prazo</sub></td>
</tr>
</table>

<sub>Imagens: interface e API do projeto executadas localmente com dados fictícios, baseados na carga de teste. O Oracle foi substituído por dados em memória apenas para as capturas.</sub>

## Minha contribuição

- **Tela de login** e validações de formulário;
- **Autenticação** no Oracle com senha protegida por bcrypt;
- **Sessões** com cookie HttpOnly, expiração e logout;
- **Controle de acesso** por perfil e projeto, e menu de conta;
- **Destaque de demandas atrasadas**;
- **Identidade visual atual** da interface, desenvolvida com auxílio do Codex e incorporada com assistência do Claude;
- **Scripts Oracle** de criação das tabelas e carga fictícia.

Listagem, cadastro, edição, detalhes e dashboard são trabalho dos colegas de equipe, com integrações minhas em alguns pontos. O histórico de commits mostra a autoria de cada parte.

## Arquitetura

```mermaid
flowchart LR
  U[Navegador<br>HTML, CSS, JavaScript] -->|cookie de sessão| A[API Express<br>TypeScript]
  A --> P{Sessão e perfil}
  P --> D[(Oracle)]
  A -->|feriados| B[BrasilAPI]
```

## Tecnologias

| Camada | Tecnologia |
| --- | --- |
| Frontend | HTML5, CSS3 e JavaScript |
| Backend | Node.js, Express e TypeScript |
| Banco de dados | Oracle |
| Senhas | bcryptjs |
| Configuração | dotenv, com `.env` fora do Git |
| Organização | Git, GitHub e GitHub Projects |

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
    ├── css/                    # Estilos por tela e o tema comum (interface.css)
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

### Iniciar a aplicação

A partir da raiz do repositório, abra o PowerShell e execute:

```powershell
cd backend
npm ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Preencha `ORACLE_USER`, `ORACLE_PASSWORD` e `ORACLE_CONNECT_STRING` em `backend/.env` com os dados do esquema preparado. Em seguida, no mesmo terminal, execute `npm start`. O TypeScript será compilado e o Express servirá a API e a interface na porta 3000.

Abra a [tela de login](http://localhost:3000/pages/login.html), defina a senha das contas como descrito em [Contas de demonstração](#contas-de-demonstração) e entre com uma delas. Para encerrar o servidor, pressione Ctrl+C.

## Contas de demonstração

Após executar a carga inicial do Oracle e iniciar o sistema, use uma das contas abaixo na tela de login.

| Nome | E-mail | Perfil | Projetos da demonstração |
| --- | --- | --- | --- |
| Ana Martins | `admin.demo@pi.example` | Administradora | Portal Acadêmico e Central de Suporte |
| Bruno Costa | `lider.demo@pi.example` | Líder | Portal Acadêmico |
| Camila Souza | `membro.demo@pi.example` | Membro | Portal Acadêmico |
| Elisa Rocha | `lider.suporte.demo@pi.example` | Líder | Central de Suporte |
| Felipe Alves | `membro.suporte.demo@pi.example` | Membro | Central de Suporte |
| Diego Lima | `inativo.demo@pi.example` | Membro inativo | Acesso bloqueado |

### Definir a senha das contas

As contas são fictícias e a senha não é publicada aqui. Depois da carga, escolha uma senha (8 caracteres ou mais, com maiúscula, minúscula, número e especial), gere o hash e aplique no esquema de teste:

```powershell
cd backend
Read-Host "Senha das contas de teste" | node scripts/gerar-hash.cjs
```

```sql
UPDATE USUARIO SET senha_hash = '<hash gerado>' WHERE email_usuario LIKE '%@pi.example';
COMMIT;
```

A conta de Diego está inativa: o login deve ser recusado mesmo com a senha correta.

## Conferência da demonstração

Na carga inicial, Ana vê cinco demandas, uma por status. Bruno vê as três do Portal Acadêmico e Elisa vê as duas da Central de Suporte. No dashboard da administradora, há duas demandas críticas, das quais uma está em aberto.

Para acompanhar uma mudança, entre como Camila, abra a demanda 1 e altere o status de Aberta para Em andamento. Reabra os detalhes e consulte o histórico. Essa operação modifica os dados de demonstração.

## Referência da API

<details>
<summary>Rotas, login, filtros e cadastro</summary>

Todas as rotas abaixo usam a base `http://localhost:3000`. Nas requisições com corpo, envie JSON com o cabeçalho `Content-Type: application/json`.

| Tela ou área | Método | Rota | Comportamento |
| ------------ | ------ | ---- | ------------- |
| Login | POST | `/login` | Confere e-mail e senha; retorna dados e perfil sem senha |
| Sessão | POST | `/logout` | Encerra a sessão atual | 
| Usuários | GET | `/usuarios` | Lista usuários ativos do Oracle sem senhas |
| Dashboard | GET | `/dashboard` | Retorna totais, agrupamentos, críticas em aberto e próximas do prazo |
| Listagem | GET | `/demandas` | Lista demandas com filtros, busca e ordenação |
| Cadastro | POST | `/demandas` | Valida prazo com BrasilAPI e cria a demanda no Oracle |
| Projetos | GET | `/projetos` | Lista projetos do Oracle |
| Detalhes e edição | GET | `/demandas/:id` | Retorna os dados de uma demanda do Oracle |
| Edição | PUT | `/demandas/:id` | Valida prazo com BrasilAPI e atualiza a demanda no Oracle |
| Status | PATCH | `/demandas/:id/status` | Valida a transição por perfil e registra a mudança no histórico |
| Comentários | GET | `/demandas/:id/comentarios` | Lista os comentários vinculados à demanda |
| Comentários | POST | `/demandas/:id/comentarios` | Valida e registra um comentário com usuário e data/hora |
| Histórico | GET | `/demandas/:id/historico` | Consulta as alterações registradas para a demanda |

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

`POST /demandas/:id/comentarios` recebe `texto` não vazio. A autoria vem da sessão autenticada. O servidor vincula o comentário à demanda e registra a data/hora automaticamente. Retorna `201` no sucesso, `400` para dados inválidos e `404` quando a demanda não existe. As consultas de detalhes e comentários também retornam `404` para demandas inexistentes.

### Critérios do dashboard

- **Em aberto:** demandas com status `Aberta`, `Em andamento` ou `Em revisão`.
- **Críticas em aberto:** demandas em aberto com prioridade `Crítica`.
- **Próximas do prazo:** demandas em aberto com vencimento entre o dia atual e os próximos sete dias, incluindo os limites. O cálculo considera os dias em UTC.

</details>

## Dados e comportamento

O perfil retornado pelo login vem da tabela PERFIL. As páginas internas e as rotas de negócio exigem uma sessão válida. Após o login, o navegador recebe um cookie HttpOnly; para testar a API em um cliente HTTP, mantenha os cookies entre requisições. O botão Sair envia `POST /logout` e encerra a sessão no servidor. A sessão expira em oito horas e é perdida quando o backend reinicia.

## Testes da API

As requisições podem ser executadas no Thunder Client, Postman ou Insomnia, com o backend em execução. Consultas usam GET sem Body; login, cadastro e comentários usam POST com Body em JSON.

Para conferir o login, substitua os valores do exemplo por uma conta ativa do Oracle e verifique o retorno `200` sem senha. Remova o campo `senha` para obter `400`, informe uma senha incorreta para obter `401` ou teste a indisponibilidade do banco para obter `503`. A consulta `GET /usuarios` retorna os usuários ativos do Oracle.

Para conferir o cadastro e a edição, envie os campos ao Oracle por `POST /demandas` ou `PUT /demandas/:id`. A validação de feriados requer conexão externa com BrasilAPI. Para os comentários, utilize o ID de uma demanda existente no caminho e envie o texto do comentário no corpo.

O projeto não possui uma suíte automatizada configurada em `npm test`.

## Limitações

- Não há suíte de testes automatizados.
- As sessões ficam em memória e se perdem quando o backend reinicia.
- O projeto depende de um esquema Oracle acessível.
- É um trabalho acadêmico, sem implantação pública.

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

**Licença:** nenhuma licença pública foi declarada. O código é um trabalho acadêmico coletivo.
