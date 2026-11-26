/*
    Autor: Pedro Frigeri - Dashboard
    Projeto: Sistema de Acompanhamento de Demandas
    Arquivo: dashboard.js
*/

document.addEventListener('DOMContentLoaded', function () {

    const camposStatus = {
        "Aberta": {
            quantidade: document.getElementById('demandas-abertas'),
            percentual: document.getElementById('percentual-abertas')
        },
        "Em andamento": {
            quantidade: document.getElementById('demandas-andamento'),
            percentual: document.getElementById('percentual-andamento')
        },
        "Em revisão": {
            quantidade: document.getElementById('demandas-revisao'),
            percentual: document.getElementById('percentual-revisao')
        },
        "Concluída": {
            quantidade: document.getElementById('demandas-concluidas'),
            percentual: document.getElementById('percentual-concluidas')
        },
        "Cancelada": {
            quantidade: document.getElementById('demandas-canceladas'),
            percentual: document.getElementById('percentual-canceladas')
        }
    };

    const campoTotal = document.getElementById('total-demandas');
    const campoPercentualTotal = document.getElementById('percentual-total');
    const listaStatus = document.getElementById('lista-status');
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

    // Calcula o percentual sobre todas as demandas visíveis à conta.
    function calcularPercentual(quantidade, total) {
        if (total === 0) {
            return '0% do total';
        }

        return `${Math.round((quantidade / total) * 100)}% do total`;
    }

    function preencherLista(lista, indicadores, categorias) {
        lista.replaceChildren();

        categorias.forEach(function (categoria) {
            const item = document.createElement('li');
            const nome = document.createElement('span');
            const quantidade = document.createElement('strong');

            nome.textContent = categoria;
            quantidade.textContent = String(obterQuantidade(indicadores, categoria));

            item.append(nome, quantidade);
            lista.appendChild(item);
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

    function adicionarCelula(linha, valor) {
        const celula = document.createElement('td');
        celula.textContent = String(valor);
        linha.appendChild(celula);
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

            adicionarCelula(linha, demanda.id);
            adicionarCelula(linha, demanda.titulo || 'Sem título');
            adicionarCelula(linha, demanda.projeto || 'Não informado');
            adicionarCelula(linha, demanda.prioridade || 'Não informada');
            adicionarCelula(linha, demanda.status || 'Não informado');
            adicionarCelula(linha, formatarPrazo(demanda.prazoFinalizacao) + avisoDeAtraso(demanda));

            tabela.appendChild(linha);
        });
    }

    function exibirIndicadores(dados) {
        if (!dados || typeof dados !== 'object') {
            throw new Error('A resposta do dashboard está em um formato inválido.');
        }

        const total = obterQuantidade({ total: dados.totalDemandas }, 'total');

        campoTotal.textContent = String(total);
        campoPercentualTotal.textContent = total === 0 ? '0% do total' : '100% do total';

        STATUS.forEach(function (status) {
            const quantidade = obterQuantidade(dados.quantidadePorStatus, status);
            const campo = camposStatus[status];

            campo.quantidade.textContent = String(quantidade);
            campo.percentual.textContent = calcularPercentual(quantidade, total);
        });

        preencherLista(listaStatus, dados.quantidadePorStatus, STATUS);
        preencherLista(listaPrioridades, dados.quantidadePorPrioridade, PRIORIDADES);
        preencherLista(listaTipos, dados.quantidadePorTipo, TIPOS);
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

    async function carregarDashboard() {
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
