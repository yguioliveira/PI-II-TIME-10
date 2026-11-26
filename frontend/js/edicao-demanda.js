/*
    Autor: Pedro Frigeri
    Projeto: Sistema de Acompanhamento de Demandas
    Arquivo: edicao-demanda.js
*/

/*
 * O fluxo atual de edição usa o modal compartilhado da listagem e está em
 * modal-demanda.js: ao abrir uma demanda, faz GET /demandas/:id e preenche os
 * campos; ao salvar, envia PUT /demandas/:id. Esta página antiga encaminha
 * para a listagem e não carrega este script.
 */

document.addEventListener('DOMContentLoaded', function () {

    const formulario = document.getElementById('formulario-edicao-demanda');

    const campoTitulo = document.getElementById('titulo');
    const campoDescricao = document.getElementById('descricao');
    const campoProjeto = document.getElementById('projeto');
    const campoTipo = document.getElementById('tipo');
    const campoPrioridade = document.getElementById('prioridade');
    const campoPrazo = document.getElementById('prazo');

    const erroTitulo = document.getElementById('erro-titulo');
    const erroDescricao = document.getElementById('erro-descricao');
    const erroProjeto = document.getElementById('erro-projeto');
    const erroTipo = document.getElementById('erro-tipo');
    const erroPrioridade = document.getElementById('erro-prioridade');
    const erroPrazo = document.getElementById('erro-prazo');

    const TITULO_TAMANHO_MINIMO = 4;
    const DESCRICAO_TAMANHO_MINIMO = 10;

    const TIPOS_VALIDOS = ['Tarefa', 'Defeito', 'Melhoria', 'Documentação'];
    const PRIORIDADES_VALIDAS = ['Crítica', 'Alta', 'Média', 'Baixa'];

    function mostrarErro(campo, elementoErro, mensagem) {
        campo.classList.add('invalido');
        campo.classList.remove('valido');
        elementoErro.textContent = mensagem;
    }

    function marcarValido(campo, elementoErro) {
        campo.classList.add('valido');
        campo.classList.remove('invalido');
        elementoErro.textContent = '';
    }

    function limparErros() {
        const campos = [campoTitulo, campoDescricao, campoProjeto, campoTipo, campoPrioridade, campoPrazo];
        const erros = [erroTitulo, erroDescricao, erroProjeto, erroTipo, erroPrioridade, erroPrazo];

        for (let i = 0; i < campos.length; i++) {
            campos[i].classList.remove('invalido');
            campos[i].classList.remove('valido');
        }

        for (let i = 0; i < erros.length; i++) {
            erros[i].textContent = '';
        }
    }

    function validarTitulo() {
        const valor = campoTitulo.value.trim();

        if (valor === '') {
            mostrarErro(campoTitulo, erroTitulo, 'Informe o título da demanda.');
            return false;
        }

        if (valor.length < TITULO_TAMANHO_MINIMO) {
            mostrarErro(campoTitulo, erroTitulo, 'O título deve ter no mínimo ' + TITULO_TAMANHO_MINIMO + ' caracteres.');
            return false;
        }

        marcarValido(campoTitulo, erroTitulo);
        return true;
    }

    function validarDescricao() {
        const valor = campoDescricao.value.trim();

        if (valor === '') {
            mostrarErro(campoDescricao, erroDescricao, 'Informe a descrição da demanda.');
            return false;
        }

        if (valor.length < DESCRICAO_TAMANHO_MINIMO) {
            mostrarErro(campoDescricao, erroDescricao, 'A descrição deve ter no mínimo ' + DESCRICAO_TAMANHO_MINIMO + ' caracteres.');
            return false;
        }

        marcarValido(campoDescricao, erroDescricao);
        return true;
    }

    function validarProjeto() {
        const valor = campoProjeto.value.trim();

        if (valor === '') {
            mostrarErro(campoProjeto, erroProjeto, 'Selecione o projeto associado.');
            return false;
        }

        marcarValido(campoProjeto, erroProjeto);
        return true;
    }

    function validarTipo() {
        const valor = campoTipo.value;

        if (!TIPOS_VALIDOS.includes(valor)) {
            mostrarErro(campoTipo, erroTipo, 'Selecione um tipo de demanda válido.');
            return false;
        }

        marcarValido(campoTipo, erroTipo);
        return true;
    }

    function validarPrioridade() {
        const valor = campoPrioridade.value;

        if (!PRIORIDADES_VALIDAS.includes(valor)) {
            mostrarErro(campoPrioridade, erroPrioridade, 'Selecione uma prioridade válida.');
            return false;
        }

        marcarValido(campoPrioridade, erroPrioridade);
        return true;
    }

    function validarPrazo() {
        const valor = campoPrazo.value.trim();

        if (valor === '') {
            mostrarErro(campoPrazo, erroPrazo, 'Informe o prazo de finalização.');
            return false;
        }

        marcarValido(campoPrazo, erroPrazo);
        return true;
    }

    // A validação abaixo pertence ao formulário antigo; a persistência atual
    // acontece pelo PUT no modal-demanda.js, que também exibe erros da API.
    formulario.addEventListener('submit', function (evento) {
        evento.preventDefault();

        limparErros();

        let formularioValido = true;

        if (!validarTitulo()) {
            formularioValido = false;
        }

        if (!validarDescricao()) {
            formularioValido = false;
        }

        if (!validarProjeto()) {
            formularioValido = false;
        }

        if (!validarTipo()) {
            formularioValido = false;
        }

        if (!validarPrioridade()) {
            formularioValido = false;
        }

        if (!validarPrazo()) {
            formularioValido = false;
        }

        if (formularioValido) {
            window.location.href = 'detalhes-demanda.html';
        }
    });

});
