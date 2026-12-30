/*
    Autor: Pedro Frigeri - Dashboard
    Projeto: Sistema de Acompanhamento de Demandas
    Arquivo: dashboard.js
*/

document.addEventListener('DOMContentLoaded', function () {

    const graficoStatus = document.getElementById('grafico-status');
    const graficoDePrazos = document.getElementById('grafico-prazos');
    const listaPrioridades = document.getElementById('lista-prioridades');
    const listaTipos = document.getElementById('lista-tipos');
    const tabelaCriticas = document.getElementById('demandas-criticas');
    const tabelaProximasDoPrazo = document.getElementById('demandas-proximas-prazo');
    const estadoCarregamento = document.getElementById('estado-carregamento');
    const erroDashboard = document.getElementById('erro-dashboard');
    const botaoAtualizar = document.getElementById('btn-atualizar-dashboard');

    const STATUS = [
        "Aberta",
        "Em andamento",
        "Em revisão",
        "Concluída",
        "Cancelada"
    ];

    const PRIORIDADES = ["Crítica", "Alta", "Média", "Baixa"];
    const TIPOS = ["Tarefa", "Defeito", "Melhoria", "Documentação"];

    function obterQuantidade(indicadores, chave) {
        const quantidade = indicadores && indicadores[chave];

        return typeof quantidade === 'number' && Number.isFinite(quantidade)
            ? quantidade
            : 0;
    }

    // Junta cada categoria à quantidade recebida, incluindo as zeradas.
    function itensDe(indicadores, categorias) {
        return categorias.map(function (categoria) {
            return { nome: categoria, valor: obterQuantidade(indicadores, categoria) };
        });
    }

    function formatarPrazo(prazo) {
        if (!prazo) {
            return 'Não informado';
        }

        const data = new Date(`${prazo}T00:00:00.000Z`);

        if (Number.isNaN(data.getTime())) {
            return prazo;
        }

        return new Intl.DateTimeFormat('pt-BR', {
            timeZone: 'UTC'
        }).format(data);
    }

    function criarLinkDemanda(demanda) {
        const link = document.createElement('a');
        link.href = `detalhes-demanda.html?id=${encodeURIComponent(demanda.id)}`;
        link.textContent = demanda.titulo || 'Sem título';
        return link;
    }

    // Monta as tabelas com as demandas já filtradas pelo servidor.
    function preencherTabela(tabela, demandas, mensagemVazia) {
        tabela.replaceChildren();

        if (!Array.isArray(demandas) || demandas.length === 0) {
            const linha = document.createElement('tr');
            const celula = document.createElement('td');

            celula.colSpan = 6;
            celula.className = 'mensagem-vazia';
            celula.textContent = mensagemVazia;
            linha.appendChild(celula);
            tabela.appendChild(linha);
            return;
        }

        demandas.forEach(function (demanda) {
            const linha = document.createElement('tr');

            criarCelula(linha, demanda.id, 'ID');
            criarCelula(linha, criarLinkDemanda(demanda), 'Título');
            criarCelula(linha, demanda.projeto || 'Não informado', 'Projeto');
            criarCelula(linha, criarEtiqueta(demanda.prioridade || 'Não informada'), 'Prioridade');
            criarCelula(linha, criarEtiqueta(demanda.status || 'Não informado'), 'Status');
            criarCelula(linha, criarPrazo(formatarPrazo(demanda.prazoFinalizacao), demanda), 'Prazo').className = 'nowrap';

            tabela.appendChild(linha);
        });
    }

    function exibirIndicadores(dados) {
        if (!dados || typeof dados !== 'object') {
            throw new Error('A resposta do dashboard está em um formato inválido.');
        }

        const total = obterQuantidade({ total: dados.totalDemandas }, 'total');

        graficoRosca(graficoStatus, itensDe(dados.quantidadePorStatus, STATUS), total, 'status');
        graficoPrazos(graficoDePrazos, dados);
        graficoColunas(listaPrioridades, itensDe(dados.quantidadePorPrioridade, PRIORIDADES), total, 'prioridade');
        graficoBarras(listaTipos, itensDe(dados.quantidadePorTipo, TIPOS), 'tipo');
        preencherTabela(
            tabelaCriticas,
            dados.demandasCriticasEmAberto,
            'Nenhuma demanda crítica em aberto.'
        );
        preencherTabela(document.getElementById("demandas-atrasadas"), dados.demandasAtrasadas,
            "Nenhuma demanda atrasada.");
        preencherTabela(
            tabelaProximasDoPrazo,
            dados.demandasProximasDoPrazo,
            'Nenhuma demanda próxima do prazo.'
        );
    }

    // Projetos, usuários e demandas recentes usam as rotas já existentes, com o mesmo controle de acesso.
    async function lerJson(rota) {
        const resposta = await fetch(rota, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(15000) });
        if (!resposta.ok) throw new Error('falha');
        return resposta.json();
    }

    function preencherNomes(id, itens, vazio, formatar) {
        const lista = document.getElementById(id);
        lista.replaceChildren(...(itens.length ? itens.map(formatar) : [vazio]).map(function (texto) {
            const item = document.createElement('li');
            item.textContent = texto;
            return item;
        }));
    }

    function preencherRecentes(demandas) {
        const tabela = document.getElementById('demandas-recentes');
        tabela.replaceChildren();
        demandas.slice(0, 8).forEach(function (demanda) {
            const linha = document.createElement('tr');
            criarCelula(linha, demanda.id, 'ID');
            criarCelula(linha, criarLinkDemanda(demanda), 'Título');
            criarCelula(linha, demanda.projeto, 'Projeto');
            criarCelula(linha, demanda.tipo, 'Tipo');
            criarCelula(linha, criarEtiqueta(demanda.prioridade), 'Prioridade');
            criarCelula(linha, demanda.responsavel, 'Responsável');
            criarCelula(linha, criarEtiqueta(demanda.status), 'Status');
            criarCelula(linha, formatarPrazo(String(demanda.dataAtualizacao || '').slice(0, 10)), 'Atualizada em').className = 'nowrap';
            tabela.appendChild(linha);
        });
        if (!demandas.length) {
            const linha = document.createElement('tr');
            const celula = document.createElement('td');
            celula.colSpan = 8;
            celula.className = 'mensagem-vazia';
            celula.textContent = 'Nenhuma demanda cadastrada.';
            linha.appendChild(celula);
            tabela.appendChild(linha);
        }
    }

    async function carregarComplementos() {
        try {
            const conta = await contaAtual;
            const administrador = conta?.perfil === 'Administrador';
            const [projetos, demandas, usuarios] = await Promise.all([
                lerJson('/projetos'),
                lerJson('/demandas?ordenarPor=dataCriacao&direcao=desc'),
                administrador ? lerJson('/usuarios') : []
            ]);
            // Uma barra por projeto, dividida pelo status das demandas.
            graficoBarras(document.getElementById('lista-projetos'), projetos.map(function (projeto) {
                const doProjeto = demandas.filter(demanda => demanda.projeto === projeto.nome);
                return {
                    nome: projeto.nome,
                    valor: doProjeto.length,
                    partes: STATUS.map(status => ({
                        nome: status,
                        valor: doProjeto.filter(demanda => demanda.status === status).length,
                        classe: `cor-${classeDe(status)}`
                    }))
                };
            }), 'projeto', 'Nenhum projeto disponível.');
            preencherRecentes(demandas);
            document.getElementById('painel-usuarios').hidden = !administrador;
            preencherNomes('lista-usuarios', usuarios, 'Nenhum usuário cadastrado.',
                usuario => `${usuario.nome} · ${usuario.email}`);
        } catch {
            graficoBarras(document.getElementById('lista-projetos'), [], 'projeto', 'Não foi possível carregar os projetos.');
        }
    }

    async function carregarDashboard() {
        carregarComplementos();
        botaoAtualizar.disabled = true;
        estadoCarregamento.textContent = 'Carregando indicadores...';
        erroDashboard.textContent = '';
        erroDashboard.hidden = true;

        try {
            let resposta;

            try {
                resposta = await fetch('/dashboard', {
                    headers: { Accept: 'application/json' },
                    signal: AbortSignal.timeout(15000)
                });
            } catch {
                throw new Error('Não foi possível acessar o servidor. Tente novamente.');
            }

            let dados;

            try {
                dados = await resposta.json();
            } catch {
                throw new Error('O servidor retornou uma resposta inválida.');
            }

            if (!resposta.ok) {
                const mensagemErro = dados && typeof dados === 'object'
                    ? dados.erro
                    : '';

                throw new Error(mensagemErro || 'Não foi possível carregar os indicadores.');
            }

            exibirIndicadores(dados);
            estadoCarregamento.textContent = 'Indicadores atualizados com sucesso.';
        } catch (erro) {
            const mensagem = erro instanceof Error
                ? erro.message
                : 'Não foi possível acessar o servidor. Tente novamente.';

            estadoCarregamento.textContent = '';
            erroDashboard.textContent = mensagem;
            erroDashboard.hidden = false;
        } finally {
            botaoAtualizar.disabled = false;
        }
    }

    botaoAtualizar.addEventListener('click', carregarDashboard);
    carregarDashboard();

});
