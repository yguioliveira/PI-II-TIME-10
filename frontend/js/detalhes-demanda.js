/*
    Autor: Israel Cunha
    Projeto: Sistema de Acompanhamento de Demandas
    Arquivo: detalhes-demanda.js
*/
 
document.addEventListener('DOMContentLoaded', function () {
 
    const formularioStatus = document.getElementById('formulario-status');
    const campoNovoStatus = document.getElementById('novo-status');
    const erroStatus = document.getElementById('erro-status');
    const valorStatusAtual = document.getElementById('valor-status');
    const listaHistorico = document.getElementById('lista-historico');
 
    const STATUS_VALIDOS = ['Aberta', 'Em andamento', 'Em revisão', 'Concluída', 'Cancelada'];
 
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
 
    function validarNovoStatus() {
        const valor = campoNovoStatus.value;
 
        if (valor === '') {
            mostrarErro(campoNovoStatus, erroStatus, 'Selecione um novo status para a demanda.');
            return false;
        }
 
        if (!STATUS_VALIDOS.includes(valor)) {
            mostrarErro(campoNovoStatus, erroStatus, 'Selecione um status válido.');
            return false;
        }
 
        const statusAtual = valorStatusAtual.textContent.trim();
 
        if (valor === statusAtual) {
            mostrarErro(campoNovoStatus, erroStatus, 'A demanda já está com o status "' + valor + '".');
            return false;
        }
 
        marcarValido(campoNovoStatus, erroStatus);
        return true;
    }
 
    formularioStatus.addEventListener('submit', function (evento) {
        evento.preventDefault();
 
        if (!validarNovoStatus()) {
            return;
        }
 
        const statusAnterior = valorStatusAtual.textContent.trim();
        const novoStatus = campoNovoStatus.value;
 
        valorStatusAtual.textContent = novoStatus;
 
        const itemHistorico = document.createElement('li');
        itemHistorico.textContent = 'Status alterado de "' + statusAnterior + '" para "' + novoStatus + '"';
        listaHistorico.appendChild(itemHistorico);
 
        campoNovoStatus.value = '';
        campoNovoStatus.classList.remove('valido');
        campoNovoStatus.classList.remove('invalido');
        erroStatus.textContent = '';
    });
 
    const formularioComentario = document.getElementById('formulario-comentario');
    const campoComentario = document.getElementById('comentario');
    const erroComentario = document.getElementById('erro-comentario');
    const listaComentarios = document.getElementById('lista-comentarios');
    const semComentarios = document.getElementById('sem-comentarios');
 
    const COMENTARIO_TAMANHO_MINIMO = 5;
 
    function validarComentario() {
        const valor = campoComentario.value.trim();
 
        if (valor === '') {
            mostrarErro(campoComentario, erroComentario, 'O comentário não pode ficar vazio.');
            return false;
        }
 
        if (valor.length < COMENTARIO_TAMANHO_MINIMO) {
            mostrarErro(campoComentario, erroComentario, 'O comentário deve ter no mínimo ' + COMENTARIO_TAMANHO_MINIMO + ' caracteres.');
            return false;
        }
 
        marcarValido(campoComentario, erroComentario);
        return true;
    }
 
    formularioComentario.addEventListener('submit', function (evento) {
        evento.preventDefault();
 
        if (!validarComentario()) {
            return;
        }
 
        if (semComentarios) {
            semComentarios.remove();
        }
 
        const itemComentario = document.createElement('li');
        itemComentario.textContent = campoComentario.value.trim();
        listaComentarios.appendChild(itemComentario);
 
        campoComentario.value = '';
        campoComentario.classList.remove('valido');
        campoComentario.classList.remove('invalido');
        erroComentario.textContent = '';
    });
 
});
