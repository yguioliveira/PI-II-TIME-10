/*
    Autor: Miguel Victor de Moraes Horcel
    Projeto: Sistema de Acompanhamento de Demandas
    Arquivo: listagem-demandas.js
*/

const campoBusca = document.querySelector("#busca");
const campoStatus = document.querySelector("#status");
const campoPrioridade = document.querySelector("#prioridade");
const campoTipo = document.querySelector("#tipo");
const campoOrdenarPor = document.querySelector("#ordenar-por");
const campoDirecaoOrdenacao = document.querySelector("#direcao-ordenacao");
const formularioFiltros = campoBusca.closest("form");
const corpoTabela = document.querySelector("#linhas-demandas");
const textoResultado = document.querySelector("#texto-resultado");
let temporizadorBusca;

formularioFiltros.addEventListener("submit", (event) => event.preventDefault());

function atualizarResumo(demandas) {
    document.querySelector("#total-demandas").textContent = demandas.length;
    document.querySelector("#total-abertas").textContent = demandas.filter((item) => item.status === "Aberta").length;
    document.querySelector("#total-andamento").textContent = demandas.filter((item) => item.status === "Em andamento").length;
    document.querySelector("#total-criticas").textContent = demandas.filter((item) => item.prioridade === "Crítica").length;
}

function adicionarCelula(linha, texto) {
    const celula = document.createElement("td");
    celula.textContent = texto || "—";
    linha.append(celula);
}

function formatarData(valor) {
    if (!valor) return "—";
    const partes = String(valor).split("T")[0].split("-");
    if (partes.length !== 3) return valor;
    const [ano, mes, dia] = partes;
    return `${dia}/${mes}/${ano}`;
}

function criarLink(texto, arquivo, id) {
    const link = document.createElement("a");
    link.className = "acao";
    link.textContent = texto;
    link.href = `${arquivo}?id=${encodeURIComponent(id)}`;
    return link;
}

function criarBotaoEditar(id) {
    const botao = document.createElement("button");
    botao.className = "acao";
    botao.type = "button";
    botao.textContent = "Editar";
    botao.addEventListener("click", () => window.abrirEdicaoDemanda?.(id));
    return botao;
}

function renderizarDemandas(demandas) {
    corpoTabela.replaceChildren();
    demandas.forEach((demanda) => {
        const linha = document.createElement("tr");
        adicionarCelula(linha, demanda.id);
        adicionarCelula(linha, demanda.titulo);
        adicionarCelula(linha, demanda.projeto);
        adicionarCelula(linha, demanda.tipo);
        adicionarCelula(linha, demanda.prioridade);
        adicionarCelula(linha, demanda.responsavel);
        adicionarCelula(linha, demanda.status);
        adicionarCelula(linha, formatarData(demanda.dataCriacao));
        adicionarCelula(linha, formatarData(demanda.prazoFinalizacao) + avisoDeAtraso(demanda));

        const acoes = document.createElement("td");
        acoes.append(criarLink("Detalhes", "detalhes-demanda.html", demanda.id));
        acoes.append(document.createTextNode(" "));
        acoes.append(criarBotaoEditar(demanda.id));
        linha.append(acoes);
        corpoTabela.append(linha);
    });
    textoResultado.textContent = demandas.length === 0
        ? "Nenhuma demanda encontrada com os filtros aplicados."
        : `Exibindo ${demandas.length} demanda(s).`;
}

async function carregarDemandas() {
    const parametros = new URLSearchParams();
    if (campoBusca.value.trim()) parametros.set("busca", campoBusca.value.trim());
    if (campoStatus.value !== "Todos") parametros.set("status", campoStatus.value);
    if (campoPrioridade.value !== "Todas") parametros.set("prioridade", campoPrioridade.value);
    if (campoTipo.value !== "Todos") parametros.set("tipo", campoTipo.value);
    if (campoOrdenarPor.value) {
        parametros.set("ordenarPor", campoOrdenarPor.value);
        parametros.set("direcao", campoDirecaoOrdenacao.value);
    }

    textoResultado.textContent = "Carregando demandas...";
    try {
        const [resposta, respostaResumo] = await Promise.all([
            fetch(`/demandas?${parametros.toString()}`),
            fetch("/demandas")
        ]);
        const [dados, todasDemandas] = await Promise.all([resposta.json(), respostaResumo.json()]);
        if (redirecionarSeProibido(resposta)) return;
        if (!resposta.ok) throw new Error(dados.erro || "Não foi possível carregar as demandas.");
        if (!respostaResumo.ok) throw new Error(todasDemandas.erro || "Não foi possível carregar o resumo.");
        renderizarDemandas(dados);
        atualizarResumo(todasDemandas);
    } catch (erro) {
        textoResultado.textContent = erro.message || "Não foi possível carregar as demandas.";
        corpoTabela.replaceChildren();
    }
}

campoBusca.addEventListener("input", () => {
    clearTimeout(temporizadorBusca);
    temporizadorBusca = setTimeout(carregarDemandas, 250);
});
campoStatus.addEventListener("change", carregarDemandas);
campoPrioridade.addEventListener("change", carregarDemandas);
campoTipo.addEventListener("change", carregarDemandas);
campoOrdenarPor.addEventListener("change", carregarDemandas);
campoDirecaoOrdenacao.addEventListener("change", carregarDemandas);
window.addEventListener("demandas:atualizar", carregarDemandas);

carregarDemandas();
