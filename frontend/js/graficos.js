/*
    Autor: Guilherme Lima de Oliveira (identidade visual desenvolvida com auxílio do Codex;
    gráficos implementados com assistência do Claude)
    Projeto: Sistema de Acompanhamento de Demandas
    Arquivo: graficos.js
    Descrição: Gráficos do dashboard em HTML e SVG, sem bibliotecas externas.
    Todos os valores vêm da API e aparecem também como texto.
*/

const SVG = 'http://www.w3.org/2000/svg';
const STATUS_ABERTOS = ['Aberta', 'Em andamento', 'Em revisão'];

function classeDe(valor) {
    return String(valor).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, '-');
}

function elemento(nome, classe, texto) {
    const item = document.createElement(nome);
    if (classe) item.className = classe;
    if (texto !== undefined) item.textContent = texto;
    return item;
}

function porcentagem(valor, total) {
    return total ? Math.round((valor / total) * 100) : 0;
}

// Cada item dos gráficos pode abrir a listagem já filtrada.
function elementoFiltro(classe, filtro, valor) {
    if (!filtro) return elemento('div', classe);
    const link = elemento('a', classe);
    link.href = `listagem-demandas.html?${new URLSearchParams({ [filtro]: valor })}`;
    return link;
}

// Rosca com o total no centro e legenda com quantidade e percentual.
function graficoRosca(alvo, itens, total, filtro) {
    const raio = 70;
    const volta = 2 * Math.PI * raio;
    const visiveis = itens.filter(item => item.valor > 0);
    const figura = elemento('div', 'rosca');
    const desenho = document.createElementNS(SVG, 'svg');
    desenho.setAttribute('viewBox', '0 0 180 180');
    desenho.setAttribute('role', 'img');
    desenho.setAttribute('aria-label', itens.map(item => `${item.nome}: ${item.valor}`).join(', '));

    function arco(classe, inicio, tamanho) {
        const circulo = document.createElementNS(SVG, 'circle');
        circulo.setAttribute('class', classe);
        circulo.setAttribute('cx', '90');
        circulo.setAttribute('cy', '90');
        circulo.setAttribute('r', String(raio));
        circulo.setAttribute('stroke-dasharray', `${tamanho} ${volta - tamanho}`);
        circulo.setAttribute('stroke-dashoffset', String(-inicio));
        circulo.setAttribute('transform', 'rotate(-90 90 90)');
        desenho.append(circulo);
        return circulo;
    }

    arco('rosca-trilho', 0, volta);
    let inicio = 0;
    visiveis.forEach(item => {
        const tamanho = (item.valor / total) * volta;
        const folga = visiveis.length > 1 ? 2 : 0;
        const fatia = arco(`rosca-fatia cor-${classeDe(item.nome)}`, inicio, Math.max(tamanho - folga, 1));
        fatia.dataset.dica = `${item.nome}: ${item.valor} (${porcentagem(item.valor, total)}%)`;
        inicio += tamanho;
    });

    const centro = elemento('div', 'rosca-centro');
    const numero = elemento('strong', '', String(total));
    numero.id = 'total-demandas';
    centro.append(numero, elemento('span', '', total === 1 ? 'demanda' : 'demandas'));
    figura.append(desenho, centro);

    const legenda = elemento('ul', 'legenda');
    itens.forEach(item => {
        const linha = elemento('li');
        const atalho = elementoFiltro('legenda-item', filtro, item.nome);
        atalho.append(
            elemento('i', `marca cor-${classeDe(item.nome)}`),
            elemento('span', 'legenda-nome', item.nome),
            elemento('strong', '', String(item.valor)),
            elemento('span', 'legenda-percentual', `${porcentagem(item.valor, total)}%`)
        );
        linha.append(atalho);
        legenda.append(linha);
    });
    alvo.replaceChildren(figura, legenda);
}

// Colunas na mesma escala, com o valor no topo e a categoria na base.
function graficoColunas(alvo, itens, total, filtro) {
    const maior = Math.max(...itens.map(item => item.valor), 1);
    alvo.replaceChildren(...itens.map(item => {
        const linha = elemento('li');
        const coluna = elementoFiltro('coluna', filtro, item.nome);
        const area = elemento('span', 'coluna-area');
        const barra = elemento('span', `coluna-barra cor-${classeDe(item.nome)}`);
        barra.style.setProperty('--altura', String(item.valor / maior));
        barra.dataset.dica = `${item.nome}: ${item.valor} (${porcentagem(item.valor, total)}%)`;
        area.append(elemento('strong', '', String(item.valor)), barra);
        coluna.append(area, elemento('span', 'coluna-nome', item.nome));
        linha.append(coluna);
        return linha;
    }));
}

// Barras horizontais; cada uma pode ser dividida em partes (por exemplo, por status).
function graficoBarras(alvo, itens, filtro, vazio) {
    const maior = Math.max(...itens.map(item => item.valor), 1);
    if (!itens.length) {
        alvo.replaceChildren(elemento('li', 'grafico-vazio', vazio));
        return;
    }
    alvo.replaceChildren(...itens.map(item => {
        const linha = elemento('li');
        const barra = elementoFiltro('barra', filtro, item.nome);
        const rotulo = elemento('span', 'barra-rotulo');
        rotulo.append(elemento('span', '', item.nome), elemento('strong', '', String(item.valor)));
        const trilho = elemento('span', 'barra-trilho');
        (item.partes || [item]).filter(parte => parte.valor > 0).forEach(parte => {
            const trecho = elemento('span', `barra-trecho ${parte.classe || ''}`);
            trecho.style.width = `${(parte.valor / maior) * 100}%`;
            trecho.dataset.dica = `${item.partes ? `${item.nome} · ` : ''}${parte.nome}: ${parte.valor}`;
            trilho.append(trecho);
        });
        barra.append(rotulo, trilho);
        linha.append(barra);
        return linha;
    }));
}

// Situação dos prazos das demandas em aberto, em uma barra dividida.
function graficoPrazos(alvo, dados) {
    const abertas = STATUS_ABERTOS.reduce((soma, status) => soma + (dados.quantidadePorStatus?.[status] || 0), 0);
    const atrasadas = dados.demandasAtrasadas?.length || 0;
    const proximas = dados.demandasProximasDoPrazo?.length || 0;
    const itens = [
        { nome: 'Atrasadas', valor: atrasadas, classe: 'cor-atrasadas' },
        { nome: 'Vencem em até 7 dias', valor: proximas, classe: 'cor-proximas' },
        { nome: 'Depois ou sem prazo', valor: Math.max(abertas - atrasadas - proximas, 0), classe: 'cor-depois' }
    ];

    const resumo = elemento('p', 'prazos-total');
    resumo.append(elemento('strong', '', String(abertas)), ` ${abertas === 1 ? 'demanda em aberto' : 'demandas em aberto'}`);
    const trilho = elemento('div', 'prazos-trilho');
    trilho.setAttribute('aria-hidden', 'true');
    itens.filter(item => item.valor > 0).forEach(item => {
        const trecho = elemento('span', item.classe);
        trecho.style.flexGrow = String(item.valor);
        trecho.dataset.dica = `${item.nome}: ${item.valor} (${porcentagem(item.valor, abertas)}%)`;
        trilho.append(trecho);
    });
    const legenda = elemento('ul', 'legenda');
    itens.forEach(item => {
        const linha = elemento('li');
        const conteudo = elemento('div', 'legenda-item');
        conteudo.append(
            elemento('i', `marca ${item.classe}`),
            elemento('span', 'legenda-nome', item.nome),
            elemento('strong', '', String(item.valor)),
            elemento('span', 'legenda-percentual', `${porcentagem(item.valor, abertas)}%`)
        );
        linha.append(conteudo);
        legenda.append(linha);
    });
    alvo.replaceChildren(resumo, trilho, legenda);
}

// Dica que acompanha o ponteiro sobre as marcas dos gráficos.
const dica = elemento('div', 'dica-grafico');
dica.hidden = true;
document.body.append(dica);
document.addEventListener('pointermove', evento => {
    const marca = evento.target.closest?.('[data-dica]');
    dica.hidden = !marca;
    if (!marca) return;
    dica.textContent = marca.dataset.dica;
    dica.style.left = `${Math.min(evento.clientX + 14, window.innerWidth - dica.offsetWidth - 8)}px`;
    dica.style.top = `${evento.clientY + 16}px`;
});
