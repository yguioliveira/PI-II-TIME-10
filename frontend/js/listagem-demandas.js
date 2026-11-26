/*
    Autor: Luca Altoé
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
let consultaAtual;

formularioFiltros.addEventListener("submit", (event) => event.preventDefault());

// Atualiza os cartões com totais calculados a partir da lista completa.
function atualizarResumo(demandas) {
    // O resumo recebe a lista completa, sem os filtros aplicados à tabela.
    document.querySelector("#total-demandas").textContent = demandas.length;
    document.querySelector("#total-abertas").textContent = demandas.filter((item) => item.status === "Aberta").length;
    document.querySelector("#total-andamento").textContent = demandas.filter((item) => item.status === "Em andamento").length;
    document.querySelector("#total-criticas").textContent = demandas.filter((item) => item.prioridade === "Crítica").length;
}

// Cria uma célula de tabela e define o texto exibido nela.
function adicionarCelula(linha, texto) {
    const celula = document.createElement("td");
    celula.textContent = texto || "—";
    linha.append(celula);
}

// Converte uma data ISO para o formato dia/mês/ano usado na tabela.
function formatarData(valor) {
    // Converte datas ISO do banco para o formato dia/mês/ano da interface.
    if (!valor) return "—";
    const partes = String(valor).split("T")[0].split("-");
    if (partes.length !== 3) return valor;
    const [ano, mes, dia] = partes;
    return `${dia}/${mes}/${ano}`;
}

// Monta um link para detalhes usando o caminho da tela e o ID da demanda.
function criarLink(texto, arquivo, id) {
    const link = document.createElement("a");
    link.className = "acao";
    link.textContent = texto;
    link.href = `${arquivo}?id=${encodeURIComponent(id)}`;
    return link;
}

// Cria o botão de edição e abre o modal com a demanda selecionada.
function criarBotaoEditar(id) {
    const botao = document.createElement("button");
    botao.className = "acao";
    botao.type = "button";
    botao.textContent = "Editar";
    botao.addEventListener("click", () => window.abrirEdicaoDemanda?.(id));
    return botao;
}

// Desenha na tabela as demandas recebidas e mostra as ações permitidas.
function renderizarDemandas(demandas, podeEditar) {
    // Recria as linhas com os dados retornados pela API e só mostra edição a quem tem permissão.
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
        if (podeEditar) {
            acoes.append(document.createTextNode(" "));
            acoes.append(criarBotaoEditar(demanda.id));
        }
        linha.append(acoes);
        corpoTabela.append(linha);
    });
    textoResultado.textContent = demandas.length === 0
        ? "Nenhuma demanda encontrada com os filtros aplicados."
        : `Exibindo ${demandas.length} demanda(s).`;
}

// Busca as demandas com os filtros atuais e atualiza a tabela e o resumo.
async function carregarDemandas() {
    clearTimeout(temporizadorBusca);
    // Cancela a consulta anterior para que uma resposta atrasada não sobrescreva filtros mais novos.
    consultaAtual?.abort();
    const controlador = new AbortController();
    consultaAtual = controlador;

    // A busca e os filtros só entram na URL quando foram preenchidos; a API
    // usa esses nomes para consultar o Oracle e retornar as demandas correspondentes.
    const parametros = new URLSearchParams();
    if (campoBusca.value.trim()) parametros.set("busca", campoBusca.value.trim());
    if (campoStatus.value !== "Todos") parametros.set("status", campoStatus.value);
    if (campoPrioridade.value !== "Todas") parametros.set("prioridade", campoPrioridade.value);
    if (campoTipo.value !== "Todos") parametros.set("tipo", campoTipo.value);
    // A ordenação envia o campo e a direção escolhidos para o servidor,
    // que ordena os resultados no banco antes de responder.
    if (campoOrdenarPor.value) {
        parametros.set("ordenarPor", campoOrdenarPor.value);
        parametros.set("direcao", campoDirecaoOrdenacao.value);
    }

    textoResultado.textContent = "Carregando demandas...";
    try {
        const opcoes = { signal: controlador.signal };
        const consultaFiltrada = fetch(parametros.size ? `/demandas?${parametros}` : "/demandas", opcoes);
        // Quando há filtros, faz uma segunda consulta sem parâmetros para calcular o resumo geral.
        const [resposta, respostaResumo, podeEditar] = await Promise.all([
            consultaFiltrada,
            parametros.size ? fetch("/demandas", opcoes) : consultaFiltrada,
            permissaoGestor
        ]);
        const dadosFiltrados = resposta.json();
        const [dados, todasDemandas] = await Promise.all([
            dadosFiltrados,
            respostaResumo === resposta ? dadosFiltrados : respostaResumo.json()
        ]);
        if (controlador.signal.aborted) return;
        if (redirecionarSeProibido(resposta)) return;
        if (!resposta.ok) throw new Error(dados.erro || "Não foi possível carregar as demandas.");
        if (!respostaResumo.ok) throw new Error(todasDemandas.erro || "Não foi possível carregar o resumo.");
        renderizarDemandas(dados, podeEditar);
        atualizarResumo(todasDemandas);
    } catch (erro) {
        if (controlador.signal.aborted) return;
        textoResultado.textContent = erro.message || "Não foi possível carregar as demandas.";
        corpoTabela.replaceChildren();
    }
}

// Recarrega os resultados quando os filtros ou a ordenação mudam.
campoBusca.addEventListener("input", () => {
    consultaAtual?.abort();
    clearTimeout(temporizadorBusca);
    // Aguarda uma pausa curta na digitação antes de consultar a API.
    temporizadorBusca = setTimeout(carregarDemandas, 250);
});
campoStatus.addEventListener("change", carregarDemandas);
campoPrioridade.addEventListener("change", carregarDemandas);
campoTipo.addEventListener("change", carregarDemandas);
campoOrdenarPor.addEventListener("change", carregarDemandas);
campoDirecaoOrdenacao.addEventListener("change", carregarDemandas);
window.addEventListener("demandas:atualizar", carregarDemandas);

carregarDemandas();
