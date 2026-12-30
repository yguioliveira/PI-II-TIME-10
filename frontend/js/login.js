/*
    Autor: Guilherme Oliveira
    Projeto: Sistema de Acompanhamento de Demandas
    Arquivo: login.js
*/

document.addEventListener('DOMContentLoaded', function () {

    const form = document.getElementById('formulario-login');
    const campoUsuario = document.getElementById('usuario');
    const campoSenha = document.getElementById('senha');

    const erroUsuario = document.getElementById('erro-usuario');
    const erroSenha = document.getElementById('erro-senha');
    const erroGeral = document.getElementById('erro-geral');

    const reqTamanho = document.getElementById('req-tamanho');
    const reqMaiuscula = document.getElementById('req-maiuscula');
    const reqMinuscula = document.getElementById('req-minuscula');
    const reqNumero = document.getElementById('req-numero');
    const reqEspecial = document.getElementById('req-especial');

    const SENHA_TAMANHO_MINIMO = 8;
    const REGEX_MAIUSCULA = /[A-Z]/;
    const REGEX_MINUSCULA = /[a-z]/;
    const REGEX_NUMERO = /[0-9]/;
    const REGEX_ESPECIAL = /[!@#$%^&*()\-_=+{}[\]|\\:;"'<>,.?/~`]/;

    const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function marcarInvalido(campo, elementoErro, mensagem) {
        campo.classList.add('invalido');
        campo.classList.remove('valido');
        elementoErro.textContent = mensagem;
    }

    function marcarValido(campo, elementoErro) {
        campo.classList.add('valido');
        campo.classList.remove('invalido');
        elementoErro.textContent = '';
    }

    function validarUsuario() {
        const valor = campoUsuario.value.trim();

        if (valor === '') {
            marcarInvalido(campoUsuario, erroUsuario, 'Informe seu e-mail.');
            return false;
        }

        if (!valor.includes('@')) {
            marcarInvalido(campoUsuario, erroUsuario, 'Informe o e-mail completo com @ e domínio.');
            return false;
        }
        if (!REGEX_EMAIL.test(valor)) {
            marcarInvalido(campoUsuario, erroUsuario, 'Digite um e-mail em um formato válido (ex: nome@dominio.com).');
            return false;
        }
        if (valor.length > 254) {
            marcarInvalido(campoUsuario, erroUsuario, 'O e-mail deve ter no máximo 254 caracteres.');
            return false;
        }

        marcarValido(campoUsuario, erroUsuario);
        return true;
    }

    function atualizarChecklistSenha(valor) {
        // A lista aparece só quando há algo digitado e ainda falta algum requisito.
        document.getElementById('requisitos-senha').hidden = !valor
            || (valor.length >= SENHA_TAMANHO_MINIMO && REGEX_MAIUSCULA.test(valor) && REGEX_MINUSCULA.test(valor)
                && REGEX_NUMERO.test(valor) && REGEX_ESPECIAL.test(valor));
        atualizarRequisito(reqTamanho, valor.length >= SENHA_TAMANHO_MINIMO);
        atualizarRequisito(reqMaiuscula, REGEX_MAIUSCULA.test(valor));
        atualizarRequisito(reqMinuscula, REGEX_MINUSCULA.test(valor));
        atualizarRequisito(reqNumero, REGEX_NUMERO.test(valor));
        atualizarRequisito(reqEspecial, REGEX_ESPECIAL.test(valor));
    }

    function atualizarRequisito(elemento, atendido) {
        if (atendido) {
            elemento.classList.add('ok');
        } else {
            elemento.classList.remove('ok');
        }
    }

    function validarSenha() {
        const valor = campoSenha.value;

        atualizarChecklistSenha(valor);

        if (valor === '') {
            marcarInvalido(campoSenha, erroSenha, 'Informe sua senha.');
            return false;
        }

        const senhaValida =
            valor.length >= SENHA_TAMANHO_MINIMO &&
            REGEX_MAIUSCULA.test(valor) &&
            REGEX_MINUSCULA.test(valor) &&
            REGEX_NUMERO.test(valor) &&
            REGEX_ESPECIAL.test(valor);

        if (!senhaValida) {
            marcarInvalido(campoSenha, erroSenha, 'A senha não atende a todos os requisitos abaixo.');
            return false;
        }

        marcarValido(campoSenha, erroSenha);
        return true;
    }

    campoUsuario.addEventListener('input', validarUsuario);
    campoSenha.addEventListener('input', validarSenha);

    const alternarSenha = document.getElementById('alternar-senha');
    alternarSenha.addEventListener('click', function () {
        const mostrar = campoSenha.type === 'password';
        campoSenha.type = mostrar ? 'text' : 'password';
        alternarSenha.textContent = mostrar ? 'Ocultar' : 'Mostrar';
    });

    // Valida os campos antes de enviar as credenciais à rota de autenticação.
    form.addEventListener('submit', async function (evento) {
        evento.preventDefault();

        const usuarioValido = validarUsuario();
        const senhaValida = validarSenha();

        if (usuarioValido && senhaValida) {
            erroGeral.textContent = '';
            const botao = document.getElementById('btn-entrar');
            botao.disabled = true;
            try {
                const resposta = await fetch('/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: campoUsuario.value.trim(), senha: campoSenha.value }),
                    signal: AbortSignal.timeout(15000)
                });
                const dados = await resposta.json();
                if (resposta.ok) {
                    window.location.href = 'dashboard.html';
                } else {
                    erroGeral.textContent = dados.erro || 'Não foi possível entrar.';
                }
            } catch {
                erroGeral.textContent = 'Não foi possível acessar o servidor. Tente novamente.';
            } finally {
                botao.disabled = false;
            }
        } else {
            erroGeral.textContent = 'Corrija os campos destacados antes de continuar.';
        }
    });

});
