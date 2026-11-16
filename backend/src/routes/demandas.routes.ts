/*
    Autores: Luca Meira Altoé (listagem de demandas) e Miguel Victor de Moraes Horcel (cadastro de demandas e projetos)
    Projeto: Sistema de Acompanhamento de Demandas
    Arquivo: demandas.routes.ts
*/

/* Rotas de consulta e cadastro de demandas e projetos */
import { Router, Request, Response } from "express";
import oracledb from "oracledb";
import { conectarOracle } from "../database";
import type { Demanda } from "../data/demandas";

const router = Router();

function normalizar(valor: string): string {
    return valor.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
}

function valorUnico(valor: unknown): string {
    return typeof valor === "string" ? valor.trim() : "";
}

function erroBanco(res: Response, mensagem: string) {
    console.error(mensagem);
    return res.status(503).json({ erro: "Não foi possível acessar os dados no Oracle." });
}

router.get("/projetos", async (_req: Request, res: Response) => {
    let conexao: oracledb.Connection | undefined;
    try {
        conexao = await conectarOracle();
        const resultado = await conexao.execute<{ id: number; nome: string }>(
            `SELECT id_projeto AS "id", nome_projeto AS "nome"
             FROM PROJETO ORDER BY nome_projeto`,
            [],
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

router.get("/demandas", async (req: Request, res: Response) => {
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
    const colunasOrdenaveis: Record<string, string> = {
        prioridade: "d.prioridade_demanda",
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

    const condicoes: string[] = [];
    const binds: Record<string, string> = {};
    if (status) { condicoes.push("LOWER(d.status_demanda) = LOWER(:status)"); binds.status = status; }
    if (prioridade) { condicoes.push("LOWER(d.prioridade_demanda) = LOWER(:prioridade)"); binds.prioridade = prioridade; }
    if (tipo) { condicoes.push("LOWER(d.tipo_demanda) = LOWER(:tipo)"); binds.tipo = tipo; }
    if (responsavel) { condicoes.push("LOWER(NVL(u.nome_usuario, '')) = LOWER(:responsavel)"); binds.responsavel = responsavel; }
    if (projeto) { condicoes.push("LOWER(p.nome_projeto) = LOWER(:projeto)"); binds.projeto = projeto; }
    if (busca) {
        condicoes.push("(INSTR(LOWER(d.titulo_demanda), LOWER(:busca)) > 0 OR INSTR(LOWER(NVL(d.descricao_demanda, '')), LOWER(:busca)) > 0)");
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

router.post("/demandas", async (req: Request, res: Response) => {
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
    if (prazoFinalizacao && (!/^\d{4}-\d{2}-\d{2}$/.test(prazoFinalizacao) || Number.isNaN(Date.parse(`${prazoFinalizacao}T00:00:00Z`)) || new Date(`${prazoFinalizacao}T00:00:00Z`).toISOString().slice(0, 10) !== prazoFinalizacao)) {
        return res.status(400).json({ erro: "Prazo inválido. Use uma data no formato AAAA-MM-DD." });
    }

    let conexao: oracledb.Connection | undefined;
    try {
        conexao = await conectarOracle();
        const projetoResult = await conexao.execute<{ id: number }>(
            `SELECT id_projeto AS "id" FROM PROJETO WHERE LOWER(nome_projeto) = LOWER(:nome)`,
            { nome: projeto }, { outFormat: oracledb.OUT_FORMAT_OBJECT, maxRows: 1 }
        );
        const projetoId = projetoResult.rows?.[0]?.id;
        if (projetoId === undefined) return res.status(400).json({ erro: "O projeto informado não existe." });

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
        const insercao = await conexao.execute<{ id: number }>(
            `INSERT INTO DEMANDA
                (titulo_demanda, descricao_demanda, tipo_demanda, prioridade_demanda,
                 status_demanda, id_projeto, id_responsavel, data_criacao, data_atualizacao, prazo_finalizacao)
             VALUES
                (:titulo, :descricao, :tipo, :prioridade,
                 'Aberta', :projetoId, :responsavelId, :agora, :agora, :prazo)
             RETURNING id_demanda INTO :id`,
            {
                titulo, descricao, tipo, prioridade, projetoId, responsavelId,
                agora,
                prazo: prazoFinalizacao ? new Date(`${prazoFinalizacao}T00:00:00Z`) : null,
                id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
            },
            { autoCommit: true }
        );
        const id = (insercao.outBinds as { id: number[] }).id[0];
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

export default router;
