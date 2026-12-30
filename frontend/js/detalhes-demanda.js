/*
    Autor: Israel Cunha
    Projeto: Sistema de Acompanhamento de Demandas
    Arquivo: detalhes-demanda.js
*/

// Marcação usada na página de detalhes e no diálogo aberto a partir da listagem.
const MODELO_DETALHES = `
    <div class="detalhes-cabecalho">
        <div>
            <p class="detalhes-rotulo" id="detalhes-id">Demanda</p>
            <h2 id="detalhes-titulo-modal">Detalhes da demanda</h2>
            <div class="demanda-etiquetas">
                <span id="detalhes-status" class="detalhes-etiqueta"></span>
                <span id="detalhes-prioridade" class="detalhes-etiqueta"></span>
            </div>
        </div>
        <div class="demanda-acoes">
            <a id="detalhes-editar" class="botao" href="listagem-demandas.html" data-acao-gestor hidden>Editar demanda</a>
        </div>
    </div>

    <p id="detalhes-carregando" class="detalhes-texto">Carregando dados da demanda...</p>
    <p id="detalhes-erro" class="detalhes-erro-geral" role="alert" aria-live="polite" hidden></p>

    <div id="detalhes-conteudo" hidden>

        <section class="detalhes-caixa">
            <h3>Descrição</h3>
            <p id="detalhes-descricao" class="detalhes-descricao"></p>
        </section>

        <section class="detalhes-caixa detalhes-info">
            <h3>Informações</h3>
            <dl class="detalhes-grade">
                <div><dt>Projeto</dt><dd id="detalhes-projeto"></dd></div>
                <div><dt>Tipo</dt><dd id="detalhes-tipo"></dd></div>
                <div><dt>Responsável</dt><dd id="detalhes-responsavel"></dd></div>
                <div><dt>Prazo de finalização</dt><dd id="detalhes-prazo"></dd></div>
                <div><dt>Criada em</dt><dd id="detalhes-criacao"></dd></div>
                <div><dt>Atualizada em</dt><dd id="detalhes-atualizacao"></dd></div>
            </dl>
            <form id="detalhes-form-status" novalidate>
                <div class="detalhes-campo">
                    <label for="detalhes-novo-status">Alterar status</label>
                    <select id="detalhes-novo-status" required>
                        <option value="">Selecione um status</option>
                        <option value="Aberta">Aberta</option>
                        <option value="Em andamento">Em andamento</option>
                        <option value="Em revisão">Em revisão</option>
                        <option value="Concluída">Concluída</option>
                        <option value="Cancelada">Cancelada</option>
                    </select>
                    <span class="detalhes-erro" id="detalhes-erro-status"></span>
                </div>
                <button type="submit" id="detalhes-salvar-status" class="botao">Confirmar status</button>
            </form>
        </section>

        <section class="detalhes-caixa">
            <h3>Comentários <span id="detalhes-total-comentarios" class="detalhes-contador">0</span></h3>
            <ul id="detalhes-lista-comentarios" class="detalhes-comentarios"></ul>
            <form id="detalhes-form-comentario" novalidate>
                <!-- O autor é sempre a conta da sessão. -->
                <div class="detalhes-campo" hidden>
                    <label for="detalhes-autor">Autor</label>
                    <select id="detalhes-autor"><option value="">Carregando usuários...</option></select>
                    <span class="detalhes-erro" id="detalhes-erro-autor"></span>
                </div>
                <div class="detalhes-campo">
                    <label for="detalhes-comentario">Novo comentário</label>
                    <textarea id="detalhes-comentario" maxlength="1000" placeholder="Escreva um comentário sobre esta demanda..."></textarea>
                    <span class="detalhes-erro" id="detalhes-erro-comentario"></span>
                </div>
                <button type="submit" id="detalhes-salvar-comentario" class="botao">Adicionar comentário</button>
            </form>
        </section>

        <!-- Histórico de alterações, preenchido pelo JS -->
        <section class="detalhes-caixa">
            <h3>Histórico de alterações <span id="detalhes-total-historico" class="detalhes-contador">0</span></h3>
            <ul id="detalhes-lista-historico" class="detalhes-comentarios"></ul>
        </section>

    </div>`;

document.addEventListener('DOMContentLoaded', function () {

    // Na página de detalhes o conteúdo fica no próprio corpo; na listagem, em um diálogo.
    const pagina = document.getElementById('conteudo-demanda');
    let modal = null;
    if (pagina) {
        pagina.innerHTML = MODELO_DETALHES;
    } else {
        modal = document.createElement('dialog');
        modal.id = 'modal-detalhes';
        modal.className = 'modal-detalhes detalhes-conteudo';
        modal.setAttribute('aria-labelledby', 'detalhes-titulo-modal');
        modal.innerHTML = '<button type="button" id="fechar-modal-detalhes" class="botao-secundario">Fechar</button>'
            + MODELO_DETALHES;
        document.body.append(modal);
    }

    const STATUS_VALIDOS = ['Aberta', 'Em andamento', 'Em revisão', 'Concluída', 'Cancelada'];
    const COMENTARIO_TAMANHO_MINIMO = 5;
    const PAGINA_LISTAGEM = 'listagem-demandas.html';

    const elementos = {
        id: document.getElementById('detalhes-id'),
        titulo: document.getElementById('detalhes-titulo-modal'),
        carregando: document.getElementById('detalhes-carregando'),
        erroGeral: document.getElementById('detalhes-erro'),
        conteudo: document.getElementById('detalhes-conteudo'),
        descricao: document.getElementById('detalhes-descricao'),
        projeto: document.getElementById('detalhes-projeto'),
        tipo: document.getElementById('detalhes-tipo'),
        prioridade: document.getElementById('detalhes-prioridade'),
        status: document.getElementById('detalhes-status'),
        responsavel: document.getElementById('detalhes-responsavel'),
        prazo: document.getElementById('detalhes-prazo'),
        criacao: document.getElementById('detalhes-criacao'),
        atualizacao: document.getElementById('detalhes-atualizacao'),
        editar: document.getElementById('detalhes-editar'),
        listaComentarios: document.getElementById('detalhes-lista-comentarios'),
        totalComentarios: document.getElementById('detalhes-total-comentarios'),
        listaHistorico: document.getElementById('detalhes-lista-historico'),
        totalHistorico: document.getElementById('detalhes-total-historico')
    };

    const formularioStatus = document.getElementById('detalhes-form-status');
    const campoNovoStatus = document.getElementById('detalhes-novo-status');
    const erroStatus = document.getElementById('detalhes-erro-status');
    const botaoStatus = document.getElementById('detalhes-salvar-status');

    const formularioComentario = document.getElementById('detalhes-form-comentario');
    const campoAutor = document.getElementById('detalhes-autor');
    const erroAutor = document.getElementById('detalhes-erro-autor');
    const campoComentario = document.getElementById('detalhes-comentario');
    const erroComentario = document.getElementById('detalhes-erro-comentario');
    const botaoComentario = document.getElementById('detalhes-salvar-comentario');

    let demandaAtual = null;
    let abertura = 0;

    // Avisa a listagem para recarregar quando algo muda pelo diálogo.
    function avisarListagem() {
        if (modal) window.dispatchEvent(new CustomEvent('demandas:atualizar'));
    }

    async function respostaJson(resposta) {
        if (redirecionarSeProibido(resposta)) throw new Error("Você não tem permissão.");
        const dados = await resposta.json().catch(() => ({}));
        if (!resposta.ok) throw new Error(dados.erro || `Falha na requisição (${resposta.status}).`);
        return dados;
    }

    function formatarData(valor, comHora) {
        if (!valor) return 'Não informado';
        const [data, hora = ''] = String(valor).split('T');
        const partes = data.split('-');
        if (partes.length !== 3) return valor;
        const [ano, mes, dia] = partes;
        const texto = `${dia}/${mes}/${ano}`;
        return comHora && hora ? `${texto} às ${hora.slice(0, 5)}` : texto;
    }

    function classeEtiqueta(valor) {
        return 'detalhes-etiqueta etiqueta-' + String(valor)
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .toLowerCase().replace(/\s+/g, '-');
    }

    function mostrarErro(campo, elementoErro, mensagem) {
        campo.classList.add('invalido');
        campo.classList.remove('valido');
        elementoErro.textContent = mensagem;
    }

    function limparCampo(campo, elementoErro) {
        campo.classList.remove('invalido', 'valido');
        elementoErro.textContent = '';
    }

    function mostrarErroGeral(mensagem) {
        elementos.erroGeral.textContent = mensagem;
        elementos.erroGeral.hidden = !mensagem;
    }

    function preencherDemanda(demanda) {
        demandaAtual = demanda;
        elementos.id.textContent = `Demanda #${demanda.id}`;
        elementos.titulo.textContent = demanda.titulo;
        elementos.descricao.textContent = demanda.descricao || 'Sem descrição.';
        elementos.projeto.textContent = demanda.projeto || '—';
        elementos.tipo.textContent = demanda.tipo || '—';
        elementos.prioridade.textContent = demanda.prioridade;
        elementos.prioridade.className = classeEtiqueta(demanda.prioridade);
        elementos.status.textContent = demanda.status;
        elementos.status.className = classeEtiqueta(demanda.status);
        elementos.responsavel.textContent = demanda.responsavel || 'Não atribuído';
        elementos.prazo.textContent = formatarData(demanda.prazoFinalizacao, false) + avisoDeAtraso(demanda);
        elementos.criacao.textContent = formatarData(demanda.dataCriacao, true);
        elementos.atualizacao.textContent = formatarData(demanda.dataAtualizacao, true);

        elementos.editar.href = `${PAGINA_LISTAGEM}?id=${encodeURIComponent(demanda.id)}`;

        Array.from(campoNovoStatus.options).forEach(function (opcao) {
            opcao.hidden = opcao.value === demanda.status;
        });
        campoNovoStatus.value = '';
    }

    function renderizarComentarios(comentarios) {
        elementos.listaComentarios.replaceChildren();
        elementos.totalComentarios.textContent = comentarios.length;

        if (comentarios.length === 0) {
            const vazio = document.createElement('li');
            vazio.className = 'detalhes-sem-comentarios';
            vazio.textContent = 'Nenhum comentário registrado.';
            elementos.listaComentarios.append(vazio);
            return;
        }

        comentarios.forEach(function (comentario) {
            const item = document.createElement('li');
            const topo = document.createElement('div');
            const autor = document.createElement('strong');
            const data = document.createElement('span');
            const texto = document.createElement('p');

            topo.className = 'detalhes-comentario-topo';
            autor.textContent = comentario.usuarioNome || 'Usuário removido';
            data.textContent = formatarData(comentario.dataHora, true);
            texto.textContent = comentario.texto;

            topo.append(autor, data);
            item.append(topo, texto);
            elementos.listaComentarios.append(item);
        });
    }

    // Mostra cada alteração: quem fez, quando e "Campo: antes → depois".
    function renderizarHistorico(historico) {
        elementos.listaHistorico.replaceChildren();
        elementos.totalHistorico.textContent = historico.length;

        if (historico.length === 0) {
            const vazio = document.createElement('li');
            vazio.className = 'detalhes-sem-comentarios';
            vazio.textContent = 'Nenhuma alteração registrada.';
            elementos.listaHistorico.append(vazio);
            return;
        }

        historico.forEach(function (registro) {
            const item = document.createElement('li');
            const topo = document.createElement('div');
            const autor = document.createElement('strong');
            const data = document.createElement('span');
            const texto = document.createElement('p');
            const seta = document.createElement('span');

            topo.className = 'detalhes-comentario-topo';
            autor.textContent = registro.usuarioNome || 'Usuário removido';
            data.textContent = formatarData(registro.dataHora, true);
            seta.className = 'detalhes-historico-seta';
            seta.textContent = '→';
            texto.append(`${registro.campo}: ${registro.valorAnterior || 'Não informado'}`, seta, registro.valorNovo || 'Não informado');

            topo.append(autor, data);
            item.append(topo, texto);
            elementos.listaHistorico.append(item);
        });
    }

    async function carregarHistorico(id, atual = abertura) {
        const historico = await fetch(`/demandas/${encodeURIComponent(id)}/historico`).then(respostaJson);
        if (atual === abertura) renderizarHistorico(historico);
    }

    // Cada carregamento confere se a demanda aberta ainda é a mesma antes de desenhar.
    async function carregarDemanda(id, atual = abertura) {
        const demanda = await fetch(`/demandas/${encodeURIComponent(id)}`).then(respostaJson);
        if (atual === abertura) preencherDemanda(demanda);
    }

    async function carregarComentarios(id, atual = abertura) {
        const comentarios = await fetch(`/demandas/${encodeURIComponent(id)}/comentarios`).then(respostaJson);
        if (atual === abertura) renderizarComentarios(comentarios);
    }

    async function carregarAutores() {
        const pessoa = await fetch('/sessao').then(respostaJson);
        const usuarios = [pessoa];
        campoAutor.replaceChildren(new Option('Selecione o autor', ''));
        usuarios.forEach(function (usuario) {
            campoAutor.add(new Option(usuario.nome, usuario.id, true, true));
        });
        campoAutor.disabled = true;
    }

    async function abrirDetalhes(id) {
        const atual = ++abertura;
        demandaAtual = null;
        elementos.conteudo.hidden = true;
        elementos.carregando.hidden = false;
        mostrarErroGeral('');
        limparCampo(campoNovoStatus, erroStatus);
        limparCampo(campoComentario, erroComentario);
        campoComentario.value = '';
        elementos.titulo.textContent = 'Detalhes da demanda';
        elementos.status.textContent = '';
        elementos.status.className = '';
        elementos.prioridade.textContent = '';
        elementos.prioridade.className = '';
        if (modal && !modal.open) modal.showModal();

        if (!/^\d+$/.test(String(id || ''))) {
            elementos.carregando.hidden = true;
            mostrarErroGeral('Nenhuma demanda informada. Abra os detalhes pela listagem de demandas.');
            return;
        }

        elementos.id.textContent = `Demanda #${id}`;
        try {
            await Promise.all([carregarDemanda(id, atual), carregarComentarios(id, atual), carregarHistorico(id, atual), carregarAutores()]);
            if (atual === abertura) elementos.conteudo.hidden = false;
        } catch (erro) {
            if (atual === abertura) mostrarErroGeral(erro.message || 'Não foi possível carregar a demanda.');
        } finally {
            if (atual === abertura) elementos.carregando.hidden = true;
        }
    }

    function validarNovoStatus() {
        const valor = campoNovoStatus.value;

        if (valor === '') {
            mostrarErro(campoNovoStatus, erroStatus, 'Selecione um novo status para a demanda.');
            return false;
        }
        if (!STATUS_VALIDOS.includes(valor)) {
            mostrarErro(campoNovoStatus, erroStatus, 'Selecione um status válido.');
            return false;
        }
        if (valor === demandaAtual.status) {
            mostrarErro(campoNovoStatus, erroStatus, `A demanda já está com o status "${valor}".`);
            return false;
        }
        if (demandaAtual.status === 'Em andamento' && valor === 'Concluída') {
            mostrarErro(campoNovoStatus, erroStatus, 'Uma demanda em andamento deve passar por revisão antes de ser concluída.');
            return false;
        }

        limparCampo(campoNovoStatus, erroStatus);
        return true;
    }

    formularioStatus.addEventListener('submit', async function (evento) {
        evento.preventDefault();
        if (!demandaAtual || !validarNovoStatus()) return;

        botaoStatus.disabled = true;
        try {
            await fetch(`/demandas/${encodeURIComponent(demandaAtual.id)}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: campoNovoStatus.value })
            }).then(respostaJson);

            // Atualiza os dados e o histórico depois de mudar o status.
            await Promise.all([carregarDemanda(demandaAtual.id), carregarHistorico(demandaAtual.id)]);
            avisarListagem();
        } catch (erro) {
            mostrarErro(campoNovoStatus, erroStatus, erro.message || 'Não foi possível alterar o status.');
        } finally {
            botaoStatus.disabled = false;
        }
    });

    function validarComentario() {
        let valido = true;
        const valor = campoComentario.value.trim();

        if (campoAutor.value === '') {
            mostrarErro(campoAutor, erroAutor, 'Selecione o autor do comentário.');
            valido = false;
        } else {
            limparCampo(campoAutor, erroAutor);
        }

        if (valor === '') {
            mostrarErro(campoComentario, erroComentario, 'O comentário não pode ficar vazio.');
            valido = false;
        } else if (valor.length < COMENTARIO_TAMANHO_MINIMO) {
            mostrarErro(campoComentario, erroComentario, `O comentário deve ter no mínimo ${COMENTARIO_TAMANHO_MINIMO} caracteres.`);
            valido = false;
        } else {
            limparCampo(campoComentario, erroComentario);
        }

        return valido;
    }

    formularioComentario.addEventListener('submit', async function (evento) {
        evento.preventDefault();
        if (!demandaAtual || !validarComentario()) return;

        botaoComentario.disabled = true;
        try {
            await fetch(`/demandas/${encodeURIComponent(demandaAtual.id)}/comentarios`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ texto: campoComentario.value.trim() })
            }).then(respostaJson);

            campoComentario.value = '';
            await carregarComentarios(demandaAtual.id);
        } catch (erro) {
            mostrarErro(campoComentario, erroComentario, erro.message || 'Não foi possível registrar o comentário.');
        } finally {
            botaoComentario.disabled = false;
        }
    });

    permissaoGestor.then(function (permitido) {
        elementos.editar.hidden = !permitido;
    });

    if (modal) {
        document.getElementById('fechar-modal-detalhes').addEventListener('click', () => modal.close());
        modal.addEventListener('click', function (evento) {
            if (evento.target === modal) modal.close();
        });
        // Na listagem, "Editar" abre o formulário sem sair da tela.
        elementos.editar.addEventListener('click', function (evento) {
            if (!demandaAtual || !window.abrirEdicaoDemanda) return;
            evento.preventDefault();
            modal.close();
            window.abrirEdicaoDemanda(demandaAtual.id);
        });
        window.abrirDetalhes = abrirDetalhes;
    } else {
        abrirDetalhes(new URLSearchParams(window.location.search).get('id'));
    }

});
