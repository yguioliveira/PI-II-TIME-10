/*
    Autor: Miguel Victor de Moraes Horcel
    Projeto: Sistema de Acompanhamento de Demandas
    Arquivo: modal-demanda.js
*/

// O mesmo formulário envia POST para cadastro e PUT para edição.
document.addEventListener("DOMContentLoaded", () => {
    const modal = document.querySelector("#modal-demanda");
    const formulario = document.querySelector("#form-modal-demanda");
    const botaoSalvar = document.querySelector("#salvar-modal-demanda");
    const erroServidor = document.querySelector("#erro-servidor-demanda");
    const campos = Object.fromEntries(["titulo", "descricao", "projeto", "tipo", "prioridade", "responsavel", "prazoFinalizacao"]
        .map((nome) => [nome, formulario.elements[nome]]));
    let idEmEdicao = null;

    // Mostra ou esconde uma mensagem retornada pela API dentro do modal.
    function mostrarErro(mensagem) {
        erroServidor.textContent = mensagem;
        erroServidor.hidden = !mensagem;
    }

    // Lê a resposta JSON e transforma erros HTTP em mensagens que a tela consegue exibir.
    async function respostaJson(resposta) {
        if (redirecionarSeProibido(resposta)) throw new Error("Você não tem permissão.");
        const dados = await resposta.json().catch(() => ({}));
        if (!resposta.ok) throw new Error(dados.erro || `Falha na requisição (${resposta.status}).`);
        return dados;
    }

    // Busca projetos e responsáveis na API para preencher os seletores do formulário.
    async function carregarOpcoes() {
        const [projetos, usuarios] = await Promise.all([
            fetch("/projetos").then(respostaJson),
            fetch("/responsaveis").then(respostaJson)
        ]);
        // Substitui as opções de um seletor pelas opções recebidas do banco.
        const preencher = (campo, itens, rotuloInicial) => {
            campo.replaceChildren(new Option(rotuloInicial, ""));
            itens.forEach((item) => campo.add(new Option(item.nome, item.nome)));
        };
        preencher(campos.projeto, projetos, "Selecione o projeto");
        preencher(campos.responsavel, usuarios, "Não atribuir");
    }

    // Limpa valores e mensagens antes de abrir um cadastro ou uma nova edição.
    function limparFormulario() {
        formulario.reset();
        mostrarErro("");
        formulario.querySelectorAll("[data-erro]").forEach((elemento) => { elemento.textContent = ""; });
        Object.values(campos).forEach((campo) => campo.classList.remove("invalido"));
    }

    // Abre o modal; se recebeu um ID, carrega a demanda para editar.
    async function abrirModal(id = null) {
        if (!await permissaoGestor) return;

        limparFormulario();
        idEmEdicao = id;
        document.querySelector("#titulo-modal-demanda").textContent = id ? "Editar demanda" : "Nova demanda";
        botaoSalvar.textContent = id ? "Salvar alterações" : "Cadastrar demanda";
        modal.showModal();
        botaoSalvar.disabled = true;
        try {
            await carregarOpcoes();
            if (id) {
                // Na edição, consulta a API para preencher o modal com os dados atuais do Oracle.
                const demanda = await fetch(`/demandas/${encodeURIComponent(id)}`).then(respostaJson);
                Object.entries(campos).forEach(([nome, campo]) => { campo.value = demanda[nome] ?? ""; });
            }
        } catch (erro) {
            mostrarErro(erro.message || "Não foi possível carregar os dados da demanda.");
        } finally {
            botaoSalvar.disabled = false;
        }
    }

    // Verifica no navegador os campos obrigatórios antes de enviar para a API.
    function validar() {
        let valido = true;
        const obrigatorios = { titulo: "Informe o título da demanda.", descricao: "Informe a descrição da demanda.", projeto: "Selecione um projeto.", tipo: "Selecione um tipo válido.", prioridade: "Selecione uma prioridade válida." };
        Object.entries(obrigatorios).forEach(([nome, mensagem]) => {
            const campo = campos[nome];
            const saida = formulario.querySelector(`[data-erro="${nome}"]`);
            const vazio = !campo.value.trim();
            const tamanhoInvalido = nome === "titulo" && campo.value.trim().length < 4 || nome === "descricao" && campo.value.trim().length < 10;
            saida.textContent = vazio || tamanhoInvalido ? (tamanhoInvalido ? "O campo não atingiu o tamanho mínimo." : mensagem) : "";
            campo.classList.toggle("invalido", vazio || tamanhoInvalido);
            valido = valido && !vazio && !tamanhoInvalido;
        });
        return valido;
    }

    // Abre o formulário vazio quando a pessoa escolhe cadastrar uma demanda.
    document.querySelector("#abrir-cadastro-demanda").addEventListener("click", () => abrirModal());
    // Os controles de fechar e cancelar encerram o modal sem enviar os dados.
    document.querySelector("#fechar-modal-demanda").addEventListener("click", () => modal.close());
    document.querySelector("#cancelar-modal-demanda").addEventListener("click", () => modal.close());
    modal.addEventListener("click", (evento) => { if (evento.target === modal) modal.close(); });

    // A listagem chama esta função ao clicar em Editar.
    window.abrirEdicaoDemanda = abrirModal;

    // Valida e envia o formulário; a presença do ID decide entre POST e PUT.
    formulario.addEventListener("submit", async (evento) => {
        evento.preventDefault();
        mostrarErro("");
        if (!validar()) return;
        const corpo = Object.fromEntries(Object.entries(campos).map(([nome, campo]) => [nome, campo.value.trim() || null]));
        botaoSalvar.disabled = true;
        try {
            // Sem ID cria com POST; com ID atualiza com PUT, e a API valida o prazo e persiste no Oracle.
            const resposta = await fetch(idEmEdicao ? `/demandas/${encodeURIComponent(idEmEdicao)}` : "/demandas", {
                method: idEmEdicao ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(corpo)
            });
            await respostaJson(resposta);
            modal.close();
            window.dispatchEvent(new CustomEvent("demandas:atualizar"));
        } catch (erro) {
            mostrarErro(erro.message || "Não foi possível salvar a demanda.");
        } finally {
            botaoSalvar.disabled = false;
        }
    });

    // Compatibilidade com links antigos para as páginas individuais.
    const parametros = new URLSearchParams(window.location.search);
    if (parametros.has("novo")) abrirModal();
    if (parametros.has("id")) abrirModal(parametros.get("id"));
});
