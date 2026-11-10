# Login com Oracle

Execute `npm ci` e `npm start` na pasta backend.
Abra http://localhost:3000/pages/login.html para usar a tela com a API.

A conexão usa o arquivo local .env, que não deve ser enviado ao Git.
Em outro computador, copie .env.example para .env e preencha usuário e senha.
O endereço do banco é privado: pode exigir a rede da faculdade ou VPN.

POST /login recebe email e senha. Consulta USUARIO e PERFIL, exige ativo = 'S'
e compara a senha com senha_hash usando bcrypt. Retorna 200 quando confere,
401 quando não confere, 400 para entrada inválida e 503 se o banco estiver indisponível.
Esta etapa só valida credenciais; ainda não cria sessão nem protege as demais rotas.
As outras rotas continuam usando os dados locais existentes.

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
