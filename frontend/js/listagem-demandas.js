/*
    Autor: Luca Altoé
    Projeto: Sistema de Acompanhamento de Demandas
    Arquivo: listagem-demandas.js
*/

const campoBusca = document.querySelector("#busca");
const campoStatus = document.querySelector("#status");
const campoPrioridade = document.querySelector("#prioridade");
const campoTipo = document.querySelector("#tipo");

const formularioFiltros = campoBusca.closest("form");

const tabela = document.querySelector(".tabela table");
const linhasDemandas = Array.from(tabela.querySelectorAll("tr")).slice(1);

const textoResultado = document.querySelector(".tabela .texto");

formularioFiltros.addEventListener("submit", function (event) {
    event.preventDefault();
});

function normalizar(texto) {
    return texto
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
}

function linhaCorrespondeAosFiltros(linha) {
    const titulo = linha.querySelector("td:nth-child(2)").innerText;
    const tipo = linha.querySelector("td:nth-child(4)").innerText;
    const prioridade = linha.querySelector("td:nth-child(5)").innerText;
    const status = linha.querySelector("td:nth-child(7)").innerText;

    const busca = normalizar(campoBusca.value);
    const statusSelecionado = campoStatus.value;
    const prioridadeSelecionada = campoPrioridade.value;
    const tipoSelecionado = campoTipo.value;

    const correspondeBusca =
        busca === "" || normalizar(titulo).includes(busca);

    const correspondeStatus =
        statusSelecionado === "Todos" || normalizar(status) === normalizar(statusSelecionado);

    const correspondePrioridade =
        prioridadeSelecionada === "Todas" || normalizar(prioridade) === normalizar(prioridadeSelecionada);

    const correspondeTipo =
        tipoSelecionado === "Todos" || normalizar(tipo) === normalizar(tipoSelecionado);

    return correspondeBusca && correspondeStatus && correspondePrioridade && correspondeTipo;
}

function aplicarFiltros() {
    let quantidadeVisivel = 0;

    linhasDemandas.forEach(function (linha) {
        const visivel = linhaCorrespondeAosFiltros(linha);
        linha.style.display = visivel ? "" : "none";

        if (visivel) {
            quantidadeVisivel++;
        }
    });

    if (quantidadeVisivel === 0) {
        textoResultado.innerText = "Nenhuma demanda encontrada com os filtros aplicados.";
    }
    else if (quantidadeVisivel === 1) {
        textoResultado.innerText = "Exibindo 1 demanda encontrada.";
    }
    else {
        textoResultado.innerText = `Exibindo ${quantidadeVisivel} demandas encontradas.`;
    }
}

campoBusca.addEventListener("input", aplicarFiltros);
campoStatus.addEventListener("change", aplicarFiltros);
campoPrioridade.addEventListener("change", aplicarFiltros);
campoTipo.addEventListener("change", aplicarFiltros);

document.querySelectorAll(".cancelar").forEach(function (link) {
    link.addEventListener("click", function (event) {
        event.preventDefault();

        const linha = link.closest("tr");
        const titulo = linha.querySelector("td:nth-child(2)").innerText.trim();
        const celulaStatus = linha.querySelector("td:nth-child(7)");

        if (celulaStatus.innerText.trim() === "Cancelada") {
            return;
        }

        const confirmou = window.confirm(
            `Deseja realmente cancelar a demanda "${titulo}"? Esta ação não poderá ser desfeita.`
        );

        if (confirmou) {
            celulaStatus.innerText = "Cancelada";
            aplicarFiltros();
        }
    });
});
