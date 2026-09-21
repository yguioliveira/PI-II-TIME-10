const formulario = document.getElementById("form-demanda");
const erroTitulo = document.getElementById("erro-titulo");
const erroDescricao = document.getElementById("erro-descricao");
const erroTipo = document.getElementById("erro-tipo");
const erroPrioridade = document.getElementById("erro-prioridade");
const erroprojeto = document.getElementById("erro-projeto");
const erroPrazo = document.getElementById("erro-prazo");

formulario.addEventListener("submit", function(event) {
    
    // limpa as mensagens de erro antes de validar de novo
    erroTitulo.textContent = "";
    erroDescricao.textContent = "";
    erroTipo.textContent = "";
    erroPrioridade.textContent = "";
    erroprojeto.textContent = "";
    erroPrazo.textContent = "";

    const titulo = document.getElementById("titulo").value.trim();
    if (titulo === "") {
        erroTitulo.textContent = "O título não pode ficar vazio.";
        event.preventDefault();
        return;
    }

    if (titulo.length < 5) {
        erroTitulo.textContent = "O título precisa ter pelo menos 5 caracteres.";
        event.preventDefault();
        return;
    }

    if (titulo.length > 100) {
        erroTitulo.textContent = "O título não pode ter mais de 100 caracteres.";
        event.preventDefault();
        return;
    }

    const descricao = document.getElementById("descricao").value.trim();
    if (descricao === "") {
        erroDescricao.textContent = "A descrição não pode ficar vazio.";
        event.preventDefault();
        return;
    }

    if (descricao.length < 10) {
        erroDescricao.textContent = "A descrição precisa ter pelo menos 10 caracteres.";
        event.preventDefault();
        return;
    }

    if (descricao.length > 200) {
        erroDescricao.textContent = "A descrição não pode ter mais de 200 caracteres.";
        event.preventDefault();
        return;
    }

    const projeto = document.getElementById("projeto").value;
    if (projeto === "Selecione o projeto") {
        erroprojeto.textContent = "Por favor, selecione um projeto.";
        event.preventDefault();
        return;
    }

    const tipo = document.getElementById("tipo").value;
    if (tipo === "Selecione o tipo") {
        erroTipo.textContent = "Por favor, selecione um tipo.";
        event.preventDefault();
        return;
    }

    const prioridade = document.getElementById("prioridade").value;
    if (prioridade === "Selecione a prioridade") {
        erroPrioridade.textContent = "Por favor, selecione uma prioridade.";
        event.preventDefault();
        return;
    }

    const prazo = document.getElementById("prazo").value;
    if (prazo !== "") {
        const dataPrazo = new Date(prazo + "T00:00:00");
        const hoje = new Date();
        if (dataPrazo < hoje) {
            erroPrazo.textContent = "O prazo não pode ser uma data no passado.";
            event.preventDefault();
            return;
        }
    }
});