# Login com Oracle

Este guia descreve a configuração e o teste da tela de login integrada ao Oracle.
Os caminhos abaixo partem da raiz do repositório, exceto quando indicado.

## Preparação e execução

É necessário ter Node.js com npm e acesso ao Oracle com as tabelas USUARIO e PERFIL criadas.
No terminal, entre em backend e instale as dependências:

```powershell
cd backend
npm ci
Copy-Item .env.example .env
```

Copie o arquivo de exemplo apenas na primeira configuração, quando ainda não houver .env.
Edite backend/.env e preencha ORACLE_USER, ORACLE_PASSWORD e ORACLE_CONNECT_STRING.
O exemplo já contém o endereço e o SID do ambiente de desenvolvimento.
O usuário da conexão Oracle é a conta que acessa as tabelas; ele não é o usuário que faz login na aplicação.
Nunca envie o .env ao GitHub: ele está listado no .gitignore.

Depois de configurar a conexão:

```powershell
npm start
```

Mantenha o terminal aberto durante os testes. Para encerrar, pressione Ctrl+C.
Use a página pelo endereço do servidor, em vez de abrir o HTML diretamente pelo explorador de arquivos.

Execute `npm ci` e `npm start` na pasta backend.
Abra http://localhost:3000/pages/login.html para usar a tela com a API.

A conexão usa o arquivo local .env, que não deve ser enviado ao Git.
Em outro computador, copie .env.example para .env e preencha usuário e senha.
O endereço do banco é privado: pode exigir a rede da faculdade ou VPN.

POST /login recebe email e senha. Consulta USUARIO e PERFIL, exige ativo = 'S'
e compara a senha com senha_hash usando bcrypt. Retorna 200 quando confere,
401 quando não confere, 400 para entrada inválida e 503 se o banco estiver indisponível.
Após validar as credenciais, o backend cria uma sessão e envia um cookie HttpOnly.
As rotas de negócio exigem esse cookie; o botão Sair encerra a sessão via POST /logout.
As outras rotas continuam usando os dados locais existentes.

## Integração pela equipe

- Reutilize conectarOracle, de src/database.ts, nas rotas que precisam do Oracle.
- Cada consulta deve usar parâmetros vinculados (como :email), nunca concatenar entradas em SQL.
- Encerre a conexão em finally, inclusive quando houver erro.
- A resposta de sucesso do login contém id, nome, email e perfil; nunca contém senha_hash.
- Abra as telas pelo servidor na porta 3000 para que fetch('/login') acesse a mesma origem.
- Cada integrante precisa configurar seu próprio .env; as credenciais não acompanham o commit.
- Sessão, logout e autorização por perfil ainda precisam ser integrados no backend pela equipe.
  O redirecionamento para dashboard.html, sozinho, não protege páginas nem outras rotas.

## Primeiro usuário

O banco precisa conter um PERFIL e um USUARIO relacionado a ele.
Para gerar o valor de senha_hash, no PowerShell, dentro de backend:

```powershell
$senhaTeste = Read-Host 'Senha do usuário de teste'
$senhaTeste | node scripts/gerar-hash.cjs
Remove-Variable senhaTeste
```

Copie o hash retornado para a coluna senha_hash do usuário ao inseri-lo no SQL Developer.
Nunca coloque a senha original nessa coluna. O script apenas gera o hash e não insere dados.
A senha é digitada visivelmente nesse comando; use apenas para preparação local do teste.
Preencha também nome_usuario, email_usuario, id_perfil e ativo = 'S'.

O hash é criado uma vez, ao cadastrar ou trocar a senha. Em cada login, a pessoa digita
a senha original. O backend usa bcrypt para verificar se ela corresponde ao hash salvo.
O hash não é descriptografado e não deve ser substituído pela senha original no banco.
O script exige no mínimo oito caracteres, maiúscula, minúscula, número e caractere especial,
com limite de 72 bytes. Ele não cria usuários nem altera o banco.

## Testes da rota

No cliente de API, envie POST para http://localhost:3000/login com
Content-Type: application/json e um corpo como:

```json
{
  "email": "email-do-usuario-cadastrado",
  "senha": "senha-original-do-usuario"
}
```

| Situação | Resposta esperada |
| --- | --- |
| E-mail e senha conferem e usuário ativo | 200, com id, nome, email e perfil |
| E-mail inexistente, senha incorreta ou usuário inativo | 401, com mensagem genérica de credenciais inválidas |
| Campos ausentes, tipos inválidos ou senha acima de 72 bytes | 400 |
| Falha de conexão ou consulta ao banco | 503 |

Na tela, o sucesso redireciona para o dashboard. Os erros são exibidos no formulário.
O teste aprovado precisa de um usuário previamente cadastrado; um banco vazio não aprova nenhum login.

## Problemas comuns

- Banco indisponível: confira rede/VPN, disponibilidade do Oracle e os valores do .env.
- Credenciais inválidas: confira o e-mail, ativo = 'S', o vínculo com PERFIL e se senha_hash contém bcrypt.
- Falha ao chamar a API pela tela: use http://localhost:3000/pages/login.html e mantenha npm start executando.
- Após alterar o .env: reinicie o backend para carregar a nova configuração.

## Arquivos envolvidos

- backend/src/database.ts: abre a conexão com Oracle a partir das variáveis do ambiente.
- backend/src/routes/login.routes.ts: consulta o usuário e verifica a senha.
- backend/scripts/gerar-hash.cjs: gera o hash para o cadastro manual.
- frontend/pages/login.html: estrutura do formulário.
- frontend/css/login.css: aparência da tela.
- frontend/js/login.js: valida os campos, chama a API e apresenta o resultado.
