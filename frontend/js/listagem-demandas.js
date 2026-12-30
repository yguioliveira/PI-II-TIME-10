/*
    Autor: Luca Altoé
    Projeto: Sistema de Acompanhamento de Demandas
    Arquivo: listagem-demandas.js
*/

const campoBusca = document.querySelector("#busca");
const campoStatus = document.querySelector("#status");
const campoPrioridade = document.querySelector("#prioridade");
const campoTipo = document.querySelector("#tipo");
const campoProjeto = document.querySelector("#projeto");
const campoOrdenarPor = document.querySelector("#ordenar-por");
const campoDirecaoOrdenacao = document.querySelector("#direcao-ordenacao");
const formularioFiltros = campoBusca.closest("form");
const corpoTabela = document.querySelector("#linhas-demandas");
const textoResultado = document.querySelector("#texto-resultado");
let temporizadorBusca;
let consultaAtual;

formularioFiltros.addEventListener("submit", (event) => event.preventDefault());

// Os gráficos do dashboard abrem a listagem já filtrada pelo endereço.
const filtrosDoEndereco = new URLSearchParams(window.location.search);
[[campoStatus, "status"], [campoPrioridade, "prioridade"], [campoTipo, "tipo"]].forEach(([campo, nome]) => {
    const valor = filtrosDoEndereco.get(nome);
    if ([...campo.options].some((opcao) => opcao.value === valor)) campo.value = valor;
});

// Atualiza os cartões com totais calculados a partir da lista completa.
function atualizarResumo(demandas) {
    // O resumo recebe a lista completa, sem os filtros aplicados à tabela.
    document.querySelector("#total-demandas").textContent = demandas.length;
    document.querySelector("#total-abertas").textContent = demandas.filter((item) => item.status === "Aberta").length;
    document.querySelector("#total-andamento").textContent = demandas.filter((item) => item.status === "Em andamento").length;
    document.querySelector("#total-criticas").textContent = demandas.filter((item) => item.prioridade === "Crítica").length;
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

// Abre os detalhes sobre a listagem, mantendo os filtros; o link continua valendo em nova aba.
function criarLinkDetalhes(texto, id) {
    const link = document.createElement("a");
    link.textContent = texto;
    link.href = `detalhes-demanda.html?id=${encodeURIComponent(id)}`;
    link.addEventListener("click", (evento) => {
        if (evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey || !window.abrirDetalhes) return;
        evento.preventDefault();
        window.abrirDetalhes(id);
    });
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
        criarCelula(linha, demanda.id, "ID");
        criarCelula(linha, criarLinkDetalhes(demanda.titulo, demanda.id), "Título");
        criarCelula(linha, demanda.projeto, "Projeto");
        criarCelula(linha, demanda.tipo, "Tipo");
        criarCelula(linha, criarEtiqueta(demanda.prioridade), "Prioridade");
        criarCelula(linha, demanda.responsavel, "Responsável");
        criarCelula(linha, criarEtiqueta(demanda.status), "Status");
        criarCelula(linha, formatarData(demanda.dataCriacao), "Criada em").className = "nowrap";
        criarCelula(linha, criarPrazo(formatarData(demanda.prazoFinalizacao), demanda), "Prazo").className = "nowrap";

        const grupo = document.createElement("div");
        grupo.className = "acoes-tabela";
        grupo.append(criarLinkDetalhes("Detalhes", demanda.id));
        if (podeEditar) grupo.append(criarBotaoEditar(demanda.id));
        const acoes = document.createElement("td");
        acoes.dataset.rotulo = "Ações";
        acoes.append(grupo);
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
    if (campoProjeto.value) parametros.set("projeto", campoProjeto.value);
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
campoProjeto.addEventListener("change", carregarDemandas);
document.querySelector("#limpar-filtros").addEventListener("click", () => {
    formularioFiltros.reset();
    carregarDemandas();
});

// O filtro de projeto mostra somente os projetos que a conta pode ver.
fetch("/projetos")
    .then((resposta) => resposta.ok ? resposta.json() : [])
    .then((projetos) => {
        projetos.forEach((projeto) => campoProjeto.add(new Option(projeto.nome, projeto.nome)));
        const escolhido = filtrosDoEndereco.get("projeto");
        if (escolhido && projetos.some((projeto) => projeto.nome === escolhido)) {
            campoProjeto.value = escolhido;
            carregarDemandas();
        }
    })
    .catch(() => {});
campoOrdenarPor.addEventListener("change", carregarDemandas);
campoDirecaoOrdenacao.addEventListener("change", carregarDemandas);
window.addEventListener("demandas:atualizar", carregarDemandas);

carregarDemandas();
