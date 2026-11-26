/*
    Autor: Miguel Victor de Moraes Horcel
    Projeto: Sistema de Acompanhamento de Demandas
    Arquivo: cadastro-demanda.js
*/

const formulario = document.getElementById("form-demanda");
const erroTitulo = document.getElementById("erro-titulo");
const erroDescricao = document.getElementById("erro-descricao");
const erroTipo = document.getElementById("erro-tipo");
const erroPrioridade = document.getElementById("erro-prioridade");
const erroprojeto = document.getElementById("erro-projeto");
const erroPrazo = document.getElementById("erro-prazo");

formulario.addEventListener("submit", function(event) {
    event.preventDefault();
    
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

    const botao = document.querySelector('button[form="form-demanda"]');
    botao.disabled = true;
    fetch("/demandas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            titulo,
            descricao,
            projeto,
            tipo,
            prioridade,
            responsavel: document.getElementById("responsavel").value,
            prazoFinalizacao: prazo || null
        })
    })
        .then(async (resposta) => {
            const dados = await resposta.json();
            if (!resposta.ok) throw new Error(dados.erro || "Não foi possível cadastrar a demanda.");
            window.location.href = "listagem-demandas.html";
        })
        .catch((erro) => {
            let mensagem = document.getElementById("erro-servidor");
            if (!mensagem) {
                mensagem = document.createElement("p");
                mensagem.id = "erro-servidor";
                mensagem.className = "erro";
                formulario.append(mensagem);
            }
            mensagem.textContent = erro.message;
            botao.disabled = false;
        });
});

async function carregarOpcoes() {
    try {
        const [respostaProjetos, respostaUsuarios] = await Promise.all([
            fetch("/projetos"),
            fetch("/responsaveis")
        ]);
        if (!respostaProjetos.ok || !respostaUsuarios.ok) throw new Error("Falha ao carregar opções.");
        const [projetos, usuarios] = await Promise.all([respostaProjetos.json(), respostaUsuarios.json()]);
        const campoProjeto = document.getElementById("projeto");
        projetos.forEach((projeto) => {
            const opcao = document.createElement("option");
            opcao.value = projeto.nome;
            opcao.textContent = projeto.nome;
            campoProjeto.append(opcao);
        });
        const campoResponsavel = document.getElementById("responsavel");
        usuarios.forEach((usuario) => {
            const opcao = document.createElement("option");
            opcao.value = usuario.nome;
            opcao.textContent = usuario.nome;
            campoResponsavel.append(opcao);
        });
    } catch (erro) {
        let mensagem = document.getElementById("erro-servidor");
        if (!mensagem) {
            mensagem = document.createElement("p");
            mensagem.id = "erro-servidor";
            mensagem.className = "erro";
            formulario.append(mensagem);
        }
        mensagem.textContent = erro.message || "Não foi possível carregar projetos e usuários.";
    }
}

carregarOpcoes();
