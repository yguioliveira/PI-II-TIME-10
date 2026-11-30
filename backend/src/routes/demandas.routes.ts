/*
    Autores: Miguel Victor de Moraes Horcel e Luca Altoé
    Projeto: Sistema de Acompanhamento de Demandas
    Arquivo: demandas.routes.ts
*/

/* Rotas de consulta e cadastro de demandas e projetos */
import { Router, Request, Response } from "express";
import oracledb from "oracledb";
import { escopo } from "../rotas-acesso";
import { conectarOracle } from "../database";
import { compararCampos, registrarHistorico } from "./detalhes.routes";
import type { Demanda } from "../data/demandas";

const router = Router();

// Padroniza textos para comparar valores sem diferenças de acentos ou maiúsculas.
function normalizar(valor: string): string {
    return valor.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
}

// Aceita somente texto vindo da requisição e remove espaços nas pontas.
function valorUnico(valor: unknown): string {
    return typeof valor === "string" ? valor.trim() : "";
}

// Registra detalhes no servidor e devolve uma resposta segura quando o Oracle falha.
function erroBanco(res: Response, mensagem: string) {
    console.error(mensagem);
    return res.status(503).json({ erro: "Não foi possível acessar os dados no Oracle." });
}

// A BrasilAPI é consultada no servidor, evitando confiar só na validação do navegador.
async function validarPrazoFeriado(data: string): Promise<boolean> {
    if (!data) return false;
    const ano = data.slice(0, 4);
    const resposta = await fetch(`https://brasilapi.com.br/api/feriados/v1/${ano}`, {
        signal: AbortSignal.timeout(7000)
    });
    if (!resposta.ok) throw new Error("Não foi possível consultar o calendário de feriados.");
    const feriados = await resposta.json() as Array<{ date?: string }>;
    return feriados.some((feriado) => feriado.date === data);
}

// Confere se a data está vazia ou se é uma data real no padrão AAAA-MM-DD.
function dataValida(data: string): boolean {
    return !data || (/^\d{4}-\d{2}-\d{2}$/.test(data)
        && !Number.isNaN(Date.parse(`${data}T00:00:00Z`))
        && new Date(`${data}T00:00:00Z`).toISOString().slice(0, 10) === data);
}

// Lista no Oracle apenas os projetos que o usuário conectado pode acessar.
router.get("/projetos", async (_req: Request, res: Response) => {
    const acesso = escopo(res, "p.id_projeto");
    let conexao: oracledb.Connection | undefined;
    try {
        conexao = await conectarOracle();
        const resultado = await conexao.execute<{ id: number; nome: string }>(
            `SELECT id_projeto AS "id", nome_projeto AS "nome"
             FROM PROJETO p WHERE ${acesso.sql} ORDER BY nome_projeto`,
            acesso.binds,
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        return res.status(200).json(resultado.rows ?? []);
    } catch {
        return erroBanco(res, "Falha ao consultar projetos no Oracle.");
    } finally {
        if (conexao) {
            try { await conexao.close(); } catch { console.error("Falha ao encerrar conexão Oracle."); }
        }
    }
});

// Busca no Oracle os usuários ativos que podem ser atribuídos a uma demanda.
router.get("/responsaveis", async (_req: Request, res: Response) => {
    let conexao: oracledb.Connection | undefined;
    try {
        conexao = await conectarOracle();
        const resultado = await conexao.execute<{ id: number; nome: string }>(
            `SELECT id_usuario AS "id", nome_usuario AS "nome"
             FROM USUARIO WHERE ativo = 'S' ORDER BY nome_usuario`,
            [], { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        return res.status(200).json(resultado.rows ?? []);
    } catch {
        return erroBanco(res, "Falha ao consultar responsáveis no Oracle.");
    } finally {
        if (conexao) {
            try { await conexao.close(); } catch { console.error("Falha ao encerrar conexão Oracle."); }
        }
    }
});

// Consulta demandas no Oracle aplicando filtros, ordenação e escopo de acesso.
router.get("/demandas", async (req: Request, res: Response) => {
    // Lê os critérios enviados pela tela; cada filtro pode ser combinado com os demais.
    const status = valorUnico(req.query.status);
    const prioridade = valorUnico(req.query.prioridade);
    const tipo = valorUnico(req.query.tipo);
    const responsavel = valorUnico(req.query.responsavel);
    const projeto = valorUnico(req.query.projeto);
    const busca = valorUnico(req.query.busca) || valorUnico(req.query.q);
    const statusPermitidos = ["Aberta", "Em andamento", "Em revisão", "Concluída", "Cancelada"];
    const prioridadesPermitidas = ["Crítica", "Alta", "Média", "Baixa"];
    const tiposPermitidos = ["Tarefa", "Defeito", "Melhoria", "Documentação"];

    if (status && !statusPermitidos.some((item) => normalizar(item) === normalizar(status))) {
        return res.status(400).json({ erro: "Status inválido." });
    }
    if (prioridade && !prioridadesPermitidas.some((item) => normalizar(item) === normalizar(prioridade))) {
        return res.status(400).json({ erro: "Prioridade inválida." });
    }
    if (tipo && !tiposPermitidos.some((item) => normalizar(item) === normalizar(tipo))) {
        return res.status(400).json({ erro: "Tipo inválido." });
    }

    const ordenarPor = valorUnico(req.query.ordenarPor);
    const direcaoValor = normalizar(valorUnico(req.query.direcao));
    // A lista permitida limita os campos da ordenação e evita inserir SQL vindo da requisição.
    const colunasOrdenaveis: Record<string, string> = {
        prioridade: "CASE NLSSORT(TRIM(d.prioridade_demanda), 'NLS_SORT=BINARY_AI') WHEN NLSSORT('Crítica', 'NLS_SORT=BINARY_AI') THEN 1 WHEN NLSSORT('Alta', 'NLS_SORT=BINARY_AI') THEN 2 WHEN NLSSORT('Média', 'NLS_SORT=BINARY_AI') THEN 3 WHEN NLSSORT('Baixa', 'NLS_SORT=BINARY_AI') THEN 4 END",
        dataCriacao: "d.data_criacao",
        prazoFinalizacao: "d.prazo_finalizacao",
        status: "d.status_demanda"
    };
    if (ordenarPor && !colunasOrdenaveis[ordenarPor]) {
        return res.status(400).json({ erro: "Campo de ordenação inválido." });
    }
    if (direcaoValor && direcaoValor !== "asc" && direcaoValor !== "desc") {
        return res.status(400).json({ erro: "Direção inválida. Use asc ou desc." });
    }

    // Restringe o resultado aos projetos vinculados à sessão (ou às demandas atribuídas ao membro).
    const acesso = escopo(res, "d.id_projeto", "d.id_responsavel");
    const condicoes = [acesso.sql];
    const binds: Record<string, string | number> = { ...acesso.binds };
    if (status) { condicoes.push("LOWER(d.status_demanda) = LOWER(:status)"); binds.status = status; }
    if (prioridade) { condicoes.push("LOWER(d.prioridade_demanda) = LOWER(:prioridade)"); binds.prioridade = prioridade; }
    if (tipo) { condicoes.push("LOWER(d.tipo_demanda) = LOWER(:tipo)"); binds.tipo = tipo; }
    if (responsavel) { condicoes.push("LOWER(NVL(u.nome_usuario, '')) = LOWER(:responsavel)"); binds.responsavel = responsavel; }
    if (projeto) { condicoes.push("LOWER(p.nome_projeto) = LOWER(:projeto)"); binds.projeto = projeto; }
    if (busca) {
        // A busca ignora diferenças entre maiúsculas/minúsculas e acentos, tanto no título quanto na descrição.
        condicoes.push(
            "(INSTR(d.titulo_demanda COLLATE BINARY_AI, :busca) > 0 OR " +
            "INSTR(d.descricao_demanda COLLATE BINARY_AI, :busca) > 0)"
        );
        binds.busca = busca;
    }

    const ordem = ordenarPor
        ? ` ORDER BY ${colunasOrdenaveis[ordenarPor]} ${direcaoValor || "asc"}${ordenarPor === "prazoFinalizacao" ? " NULLS LAST" : ""}`
        : " ORDER BY d.id_demanda";
    const sql = `SELECT d.id_demanda AS "id", d.titulo_demanda AS "titulo",
                        NVL(d.descricao_demanda, '') AS "descricao",
                        d.tipo_demanda AS "tipo", d.prioridade_demanda AS "prioridade",
                        d.status_demanda AS "status", p.nome_projeto AS "projeto",
                        NVL(u.nome_usuario, '') AS "responsavel",
                        TO_CHAR(d.data_criacao, 'YYYY-MM-DD\"T\"HH24:MI:SS') AS "dataCriacao",
                        TO_CHAR(d.data_atualizacao, 'YYYY-MM-DD\"T\"HH24:MI:SS') AS "dataAtualizacao",
                        TO_CHAR(d.prazo_finalizacao, 'YYYY-MM-DD') AS "prazoFinalizacao"
                 FROM DEMANDA d JOIN PROJETO p ON p.id_projeto = d.id_projeto
                 LEFT JOIN USUARIO u ON u.id_usuario = d.id_responsavel
                 ${condicoes.length ? `WHERE ${condicoes.join(" AND ")}` : ""}${ordem}`;

    let conexao: oracledb.Connection | undefined;
    try {
        conexao = await conectarOracle();
        const resultado = await conexao.execute<Demanda>(sql, binds, { outFormat: oracledb.OUT_FORMAT_OBJECT });
        return res.status(200).json((resultado.rows ?? []).map((item) => ({
            ...item,
            descricao: item.descricao ?? "",
            responsavel: item.responsavel ?? "",
            prazoFinalizacao: item.prazoFinalizacao ?? null
        })));
    } catch {
        return erroBanco(res, "Falha ao consultar demandas no Oracle.");
    } finally {
        if (conexao) {
            try { await conexao.close(); } catch { console.error("Falha ao encerrar conexão Oracle."); }
        }
    }
});

// Retorna um registro para preencher o formulário de edição.
router.get("/demandas/:id", async (req: Request, res: Response) => {
    const acesso = escopo(res, "d.id_projeto", "d.id_responsavel");
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ erro: "O id da demanda deve ser um número inteiro positivo." });
    let conexao: oracledb.Connection | undefined;
    try {
        conexao = await conectarOracle();
        const resultado = await conexao.execute<Demanda>(
            `SELECT d.id_demanda AS "id", d.titulo_demanda AS "titulo",
                    NVL(d.descricao_demanda, '') AS "descricao", d.tipo_demanda AS "tipo",
                    d.prioridade_demanda AS "prioridade", d.status_demanda AS "status",
                    p.nome_projeto AS "projeto", NVL(u.nome_usuario, '') AS "responsavel",
                    TO_CHAR(d.data_criacao, 'YYYY-MM-DD"T"HH24:MI:SS') AS "dataCriacao",
                    TO_CHAR(d.data_atualizacao, 'YYYY-MM-DD"T"HH24:MI:SS') AS "dataAtualizacao",
                    TO_CHAR(d.prazo_finalizacao, 'YYYY-MM-DD') AS "prazoFinalizacao"
             FROM DEMANDA d JOIN PROJETO p ON p.id_projeto = d.id_projeto
             LEFT JOIN USUARIO u ON u.id_usuario = d.id_responsavel
             WHERE d.id_demanda = :id AND ${acesso.sql}`,
            { id, ...acesso.binds }, { outFormat: oracledb.OUT_FORMAT_OBJECT, maxRows: 1 }
        );
        if (!resultado.rows?.[0]) return res.locals.usuario.perfil === "Administrador"
            ? res.status(404).json({ erro: "Demanda não encontrada." })
            : res.status(403).json({ erro: "Você não tem permissão." });
        return res.status(200).json({ ...resultado.rows[0], descricao: resultado.rows[0].descricao ?? "", responsavel: resultado.rows[0].responsavel ?? "", prazoFinalizacao: resultado.rows[0].prazoFinalizacao ?? "" });
    } catch {
        return erroBanco(res, "Falha ao consultar demanda no Oracle.");
    } finally {
        if (conexao) { try { await conexao.close(); } catch { console.error("Falha ao encerrar conexão Oracle."); } }
    }
});

// Valida os campos e o feriado, então cria a demanda no Oracle com status inicial Aberta.
router.post("/demandas", async (req: Request, res: Response) => {
    if (res.locals.usuario.perfil.startsWith("Membro")) return res.status(403).json({ erro: "Ação restrita a gestores." });
    const projetoAcesso = escopo(res, "p.id_projeto");
    const corpo: unknown = req.body;
    if (typeof corpo !== "object" || corpo === null || Array.isArray(corpo)) {
        return res.status(400).json({ erro: "O corpo da requisição deve ser um objeto JSON." });
    }
    const dados = corpo as Record<string, unknown>;
    const titulo = typeof dados.titulo === "string" ? dados.titulo.trim() : "";
    const descricao = typeof dados.descricao === "string" ? dados.descricao.trim() : "";
    const tipo = valorUnico(dados.tipo);
    const prioridade = valorUnico(dados.prioridade);
    const projeto = valorUnico(dados.projeto);
    const responsavel = valorUnico(dados.responsavel);
    const prazoFinalizacao = valorUnico(dados.prazoFinalizacao);

    if (!titulo || !descricao) return res.status(400).json({ erro: "Título e descrição são obrigatórios." });
    if (!["Tarefa", "Defeito", "Melhoria", "Documentação"].includes(tipo)) return res.status(400).json({ erro: "Tipo inválido." });
    if (!["Crítica", "Alta", "Média", "Baixa"].includes(prioridade)) return res.status(400).json({ erro: "Prioridade inválida." });
    if (!projeto) return res.status(400).json({ erro: "O projeto é obrigatório." });
    if (!dataValida(prazoFinalizacao)) {
        return res.status(400).json({ erro: "Prazo inválido. Use uma data no formato AAAA-MM-DD." });
    }
    try {
        if (await validarPrazoFeriado(prazoFinalizacao)) return res.status(400).json({ erro: "O prazo de finalização não pode cair em um feriado nacional." });
    } catch (erro) {
        console.error("Falha na validação externa de feriados.", erro);
        return res.status(503).json({ erro: "Não foi possível validar o prazo. Tente novamente." });
    }

    let conexao: oracledb.Connection | undefined;
    try {
        conexao = await conectarOracle();
        const projetoResult = await conexao.execute<{ id: number }>(
            `SELECT id_projeto AS "id" FROM PROJETO p WHERE LOWER(nome_projeto) = LOWER(:nome) AND ${projetoAcesso.sql}`,
            { nome: projeto, ...projetoAcesso.binds }, { outFormat: oracledb.OUT_FORMAT_OBJECT, maxRows: 1 }
        );
        const projetoId = projetoResult.rows?.[0]?.id;
        if (projetoId === undefined) return res.locals.usuario.perfil === "Administrador"
            ? res.status(400).json({ erro: "O projeto informado não existe." })
            : res.status(403).json({ erro: "Você não tem permissão." });

        let responsavelId: number | null = null;
        if (responsavel) {
            const usuarioResult = await conexao.execute<{ id: number }>(
                `SELECT id_usuario AS "id" FROM USUARIO WHERE LOWER(nome_usuario) = LOWER(:nome) AND ativo = 'S'`,
                { nome: responsavel }, { outFormat: oracledb.OUT_FORMAT_OBJECT, maxRows: 1 }
            );
            responsavelId = usuarioResult.rows?.[0]?.id ?? null;
            if (responsavelId === null) return res.status(400).json({ erro: "O responsável informado não existe." });
        }

        const agora = new Date();
        const insercao = await conexao.execute<{ id: number[] }>(
            `INSERT INTO DEMANDA
                (titulo_demanda, descricao_demanda, tipo_demanda, prioridade_demanda,
                 status_demanda, id_projeto, id_responsavel, data_criacao, data_atualizacao, prazo_finalizacao)
             VALUES
                (:titulo, :descricao, :tipo, :prioridade,
                 'Aberta', :projetoId, :responsavelId, :agora, :agora, TO_DATE(:prazo, 'YYYY-MM-DD'))
             RETURNING id_demanda INTO :id`,
            {
                titulo, descricao, tipo, prioridade, projetoId, responsavelId,
                agora,
                prazo: prazoFinalizacao || null,
                id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
            },
            { autoCommit: true }
        );
        const id = insercao.outBinds?.id[0];
        const consulta = await conexao.execute<Demanda>(
            `SELECT d.id_demanda AS "id", d.titulo_demanda AS "titulo",
                    NVL(d.descricao_demanda, '') AS "descricao", d.tipo_demanda AS "tipo",
                    d.prioridade_demanda AS "prioridade", d.status_demanda AS "status",
                    p.nome_projeto AS "projeto", NVL(u.nome_usuario, '') AS "responsavel",
                    TO_CHAR(d.data_criacao, 'YYYY-MM-DD\"T\"HH24:MI:SS') AS "dataCriacao",
                    TO_CHAR(d.data_atualizacao, 'YYYY-MM-DD\"T\"HH24:MI:SS') AS "dataAtualizacao",
                    TO_CHAR(d.prazo_finalizacao, 'YYYY-MM-DD') AS "prazoFinalizacao"
             FROM DEMANDA d JOIN PROJETO p ON p.id_projeto = d.id_projeto
             LEFT JOIN USUARIO u ON u.id_usuario = d.id_responsavel
             WHERE d.id_demanda = :id`,
            { id }, { outFormat: oracledb.OUT_FORMAT_OBJECT, maxRows: 1 }
        );
        return res.status(201).json(consulta.rows?.[0]);
    } catch {
        return erroBanco(res, "Falha ao cadastrar demanda no Oracle.");
    } finally {
        if (conexao) {
            try { await conexao.close(); } catch { console.error("Falha ao encerrar conexão Oracle."); }
        }
    }
});

// Valida e atualiza a demanda; registra no histórico as mudanças de responsável, prioridade e prazo.
router.put("/demandas/:id", async (req: Request, res: Response) => {
    if (res.locals.usuario.perfil.startsWith("Membro")) return res.status(403).json({ erro: "Ação restrita a gestores." });
    const projetoAcesso = escopo(res, "p.id_projeto");
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ erro: "O id da demanda deve ser um número inteiro positivo." });
    const corpo: unknown = req.body;
    if (typeof corpo !== "object" || corpo === null || Array.isArray(corpo)) return res.status(400).json({ erro: "O corpo da requisição deve ser um objeto JSON." });
    const dados = corpo as Record<string, unknown>;
    const titulo = typeof dados.titulo === "string" ? dados.titulo.trim() : "";
    const descricao = typeof dados.descricao === "string" ? dados.descricao.trim() : "";
    const tipo = valorUnico(dados.tipo);
    const prioridade = valorUnico(dados.prioridade);
    const projeto = valorUnico(dados.projeto);
    const responsavel = valorUnico(dados.responsavel);
    const prazoFinalizacao = valorUnico(dados.prazoFinalizacao);
    if (!titulo || !descricao || !projeto) return res.status(400).json({ erro: "Título, descrição e projeto são obrigatórios." });
    if (! ["Tarefa", "Defeito", "Melhoria", "Documentação"].includes(tipo)) return res.status(400).json({ erro: "Tipo inválido." });
    if (! ["Crítica", "Alta", "Média", "Baixa"].includes(prioridade)) return res.status(400).json({ erro: "Prioridade inválida." });
    if (!dataValida(prazoFinalizacao)) return res.status(400).json({ erro: "Prazo inválido. Use uma data no formato AAAA-MM-DD." });
    try {
        if (await validarPrazoFeriado(prazoFinalizacao)) return res.status(400).json({ erro: "O prazo de finalização não pode cair em um feriado nacional." });
    } catch (erro) {
        console.error("Falha na validação externa de feriados.", erro);
        return res.status(503).json({ erro: "Não foi possível validar o prazo. Tente novamente." });
    }

    let conexao: oracledb.Connection | undefined;
    try {
        conexao = await conectarOracle();
        const acesso = escopo(res, "d.id_projeto");
        const existente = await conexao.execute<{
            responsavelId: number | null;
            prioridade: string;
            prazoFinalizacao: string | null;
        }>(
            `SELECT d.id_responsavel AS "responsavelId", d.prioridade_demanda AS "prioridade",
                    TO_CHAR(d.prazo_finalizacao, 'YYYY-MM-DD') AS "prazoFinalizacao"
             FROM DEMANDA d WHERE d.id_demanda = :id AND ${acesso.sql} FOR UPDATE`,
            { id, ...acesso.binds }, { outFormat: oracledb.OUT_FORMAT_OBJECT, maxRows: 1 }
        );
        const anterior = existente.rows?.[0];
        if (!anterior) return res.locals.usuario.perfil === "Administrador"
            ? res.status(404).json({ erro: "Demanda não encontrada." })
            : res.status(403).json({ erro: "Você não tem permissão." });
        const projetoResult = await conexao.execute<{ id: number }>(`SELECT id_projeto AS "id" FROM PROJETO p WHERE LOWER(nome_projeto) = LOWER(:nome) AND ${projetoAcesso.sql}`, { nome: projeto, ...projetoAcesso.binds }, { outFormat: oracledb.OUT_FORMAT_OBJECT, maxRows: 1 });
        const projetoId = projetoResult.rows?.[0]?.id;
        if (projetoId === undefined) return res.locals.usuario.perfil === "Administrador"
            ? res.status(400).json({ erro: "O projeto informado não existe." })
            : res.status(403).json({ erro: "Você não tem permissão." });
        let responsavelId: number | null = null;
        let responsavelNovo: string | null = null;
        if (responsavel) {
            const usuarioResult = await conexao.execute<{ id: number; nome: string }>(
                `SELECT id_usuario AS "id", nome_usuario AS "nome"
                 FROM USUARIO WHERE LOWER(nome_usuario) = LOWER(:nome) AND ativo = 'S'`,
                { nome: responsavel }, { outFormat: oracledb.OUT_FORMAT_OBJECT, maxRows: 1 }
            );
            responsavelId = usuarioResult.rows?.[0]?.id ?? null;
            if (responsavelId === null) return res.status(400).json({ erro: "O responsável informado não existe ou está inativo." });
            responsavelNovo = usuarioResult.rows?.[0]?.nome ?? responsavel;
        }
        let responsavelAnterior: string | null = null;
        if (anterior.responsavelId !== null) {
            const usuarioAnterior = await conexao.execute<{ nome: string }>(
                `SELECT nome_usuario AS "nome" FROM USUARIO WHERE id_usuario = :id`,
                { id: anterior.responsavelId }, { outFormat: oracledb.OUT_FORMAT_OBJECT, maxRows: 1 }
            );
            responsavelAnterior = usuarioAnterior.rows?.[0]?.nome ?? null;
        }

        // Reúne os valores exibidos na tela; o helper compara e retorna somente os campos alterados.
        const alteracoes = compararCampos(
            {
                "Responsável": responsavelAnterior,
                "Prioridade": anterior.prioridade,
                "Prazo de finalização": anterior.prazoFinalizacao
            },
            {
                "Responsável": responsavelNovo,
                "Prioridade": prioridade,
                "Prazo de finalização": prazoFinalizacao || null
            }
        );
        const atualizadaEm = new Date();
        await conexao.execute(
            `UPDATE DEMANDA SET titulo_demanda = :titulo, descricao_demanda = :descricao,
                 tipo_demanda = :tipo, prioridade_demanda = :prioridade,
                 id_projeto = :projetoId, id_responsavel = :responsavelId,
                 prazo_finalizacao = TO_DATE(:prazo, 'YYYY-MM-DD'), data_atualizacao = :atualizadaEm
             WHERE id_demanda = :id`,
            { id, titulo, descricao, tipo, prioridade, projetoId, responsavelId,
                prazo: prazoFinalizacao || null, atualizadaEm }
        );
        // Salva cada alteração do histórico junto com a edição e confirma ambas no mesmo commit.
        await registrarHistorico(conexao, id, res.locals.usuario.id, alteracoes);
        const resultado = await conexao.execute<Demanda>(
            `SELECT d.id_demanda AS "id", d.titulo_demanda AS "titulo", NVL(d.descricao_demanda, '') AS "descricao",
                    d.tipo_demanda AS "tipo", d.prioridade_demanda AS "prioridade", d.status_demanda AS "status",
                    p.nome_projeto AS "projeto", NVL(u.nome_usuario, '') AS "responsavel",
                    TO_CHAR(d.data_criacao, 'YYYY-MM-DD"T"HH24:MI:SS') AS "dataCriacao",
                    TO_CHAR(d.data_atualizacao, 'YYYY-MM-DD"T"HH24:MI:SS') AS "dataAtualizacao",
                    TO_CHAR(d.prazo_finalizacao, 'YYYY-MM-DD') AS "prazoFinalizacao"
             FROM DEMANDA d JOIN PROJETO p ON p.id_projeto = d.id_projeto
             LEFT JOIN USUARIO u ON u.id_usuario = d.id_responsavel WHERE d.id_demanda = :id`,
            { id }, { outFormat: oracledb.OUT_FORMAT_OBJECT, maxRows: 1 }
        );
        await conexao.commit();
        return res.status(200).json(resultado.rows?.[0]);
    } catch (erro) {
        if (conexao) {
            try { await conexao.rollback(); } catch { console.error("Falha ao desfazer atualização incompleta da demanda."); }
        }
        console.error("Falha ao atualizar demanda e registrar histórico.", erro);
        return erroBanco(res, "Falha ao atualizar demanda no Oracle.");
    } finally {
        if (conexao) { try { await conexao.close(); } catch { console.error("Falha ao encerrar conexão Oracle."); } }
    }
});

export default router;
