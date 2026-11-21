    /*
        Autor: Israel Cunha - Detalhes da demanda
        Projeto: Sistema de Acompanhamento de Demandas
        Arquivo: detalhes.routes.ts
    */

    import { Router, Request, Response } from "express";
    import oracledb from "oracledb";
    import { escopo } from "../rotas-acesso";
    import { conectarOracle } from "../database";
    import type { Comentario } from "../data/comentarios";

    const router = Router();

    const STATUS_VALIDOS = ["Aberta", "Em andamento", "Em revisão", "Concluída", "Cancelada"];

    const SQL_COMENTARIO = `
        SELECT c.id_comentario AS "id", c.id_demanda AS "demandaId",
            c.id_usuario AS "usuarioId", u.nome_usuario AS "usuarioNome",
            c.texto AS "texto",
            TO_CHAR(c.data_hora, 'YYYY-MM-DD"T"HH24:MI:SS') AS "dataHora"
        FROM COMENTARIO c
        LEFT JOIN USUARIO u ON u.id_usuario = c.id_usuario`;

    function lerId(valor: string): number | null {
        return /^\d+$/.test(valor) && Number(valor) > 0 ? Number(valor) : null;
    }

    async function fecharConexao(conexao: oracledb.Connection | undefined) {
        if (!conexao) return;
        try { await conexao.close(); } catch { console.error("Falha ao encerrar conexão Oracle."); }
    }

    async function buscarStatusDemanda(conexao: oracledb.Connection, id: number, res: Response, alterar = false): Promise<string | null> {
        const acesso = escopo(res, "d.id_projeto", "d.id_responsavel");
        const responsavel = alterar && res.locals.usuario.perfil.startsWith("Membro");
        const resultado = await conexao.execute<{ status: string }>(
            `SELECT status_demanda AS "status" FROM DEMANDA d WHERE id_demanda = :id AND ${acesso.sql}
             ${responsavel ? "AND d.id_responsavel = :acessoId" : ""} ${alterar ? "FOR UPDATE" : ""}`,
            { id, ...acesso.binds },
            { outFormat: oracledb.OUT_FORMAT_OBJECT, maxRows: 1 }
        );
        return resultado.rows?.[0]?.status ?? null;
    }

    router.get("/demandas/:id/comentarios", async (req: Request, res: Response) => {
        const id = lerId(String(req.params.id));
        if (id === null) {
            return res.status(400).json({ erro: "O id da demanda deve ser um número inteiro positivo." });
        }

        let conexao: oracledb.Connection | undefined;
        try {
            conexao = await conectarOracle();
            if (await buscarStatusDemanda(conexao, id, res) === null) {
                return res.locals.usuario.perfil === "Administrador"
                    ? res.status(404).json({ erro: "Demanda não encontrada." })
                    : res.status(403).json({ erro: "Você não tem permissão." });
            }
            const resultado = await conexao.execute<Comentario>(
                `${SQL_COMENTARIO}
                WHERE c.id_demanda = :id
                ORDER BY c.data_hora, c.id_comentario`,
                { id },
                { outFormat: oracledb.OUT_FORMAT_OBJECT }
            );
            return res.status(200).json(resultado.rows ?? []);
        } catch (erro) {
            console.error("Falha ao consultar comentários no Oracle.", erro);
            return res.status(503).json({ erro: "Não foi possível consultar os comentários no Oracle." });
        } finally {
            await fecharConexao(conexao);
        }
    });

    router.post("/demandas/:id/comentarios", async (req: Request, res: Response) => {
        const id = lerId(String(req.params.id));
        if (id === null) {
            return res.status(400).json({ erro: "O id da demanda deve ser um número inteiro positivo." });
        }

        const corpo: unknown = req.body;
        if (typeof corpo !== "object" || corpo === null || Array.isArray(corpo)) {
            return res.status(400).json({ erro: "O corpo da requisição deve ser um objeto JSON." });
        }
        const { texto } = corpo as Record<string, unknown>;
        const usuarioId = res.locals.usuario.id;

        if (typeof texto !== "string" || !texto.trim()) {
            return res.status(400).json({ erro: "O texto do comentário é obrigatório e não pode ficar vazio." });
        }
        if (texto.trim().length > 1000) {
            return res.status(400).json({ erro: "O comentário deve ter no máximo 1000 caracteres." });
        }
        if (typeof usuarioId !== "number" || !Number.isInteger(usuarioId) || usuarioId <= 0) {
            return res.status(400).json({ erro: "O usuário do comentário é obrigatório (usuarioId numérico)." });
        }

        let conexao: oracledb.Connection | undefined;
        try {
            conexao = await conectarOracle();
            if (await buscarStatusDemanda(conexao, id, res) === null) {
                return res.locals.usuario.perfil === "Administrador"
                    ? res.status(404).json({ erro: "Demanda não encontrada." })
                    : res.status(403).json({ erro: "Você não tem permissão." });
            }

            const usuario = await conexao.execute(
                `SELECT id_usuario FROM USUARIO WHERE id_usuario = :usuarioId AND ativo = 'S'`,
                { usuarioId }, { maxRows: 1 }
            );
            if (!usuario.rows?.length) {
                return res.status(400).json({ erro: "O usuário informado não existe ou está inativo." });
            }

            const insercao = await conexao.execute<{ id: number[] }>(
                `INSERT INTO COMENTARIO (id_demanda, id_usuario, texto, data_hora)
                VALUES (:demandaId, :usuarioId, :texto, :agora)
                RETURNING id_comentario INTO :id`,
                {
                    demandaId: id,
                    usuarioId,
                    texto: texto.trim(),
                    agora: new Date(),
                    id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
                },
                { autoCommit: true }
            );

            const comentarioId = insercao.outBinds?.id[0];
            const criado = await conexao.execute<Comentario>(
                `${SQL_COMENTARIO} WHERE c.id_comentario = :comentarioId`,
                { comentarioId },
                { outFormat: oracledb.OUT_FORMAT_OBJECT, maxRows: 1 }
            );
            return res.status(201).json(criado.rows?.[0]);
        } catch (erro) {
            console.error("Falha ao registrar comentário no Oracle.", erro);
            return res.status(503).json({ erro: "Não foi possível registrar o comentário no Oracle." });
        } finally {
            await fecharConexao(conexao);
        }
    });

    router.patch("/demandas/:id/status", async (req: Request, res: Response) => {
        const id = lerId(String(req.params.id));
        if (id === null) {
            return res.status(400).json({ erro: "O id da demanda deve ser um número inteiro positivo." });
        }

        const corpo: unknown = req.body;
        if (typeof corpo !== "object" || corpo === null || Array.isArray(corpo)) {
            return res.status(400).json({ erro: "O corpo da requisição deve ser um objeto JSON." });
        }
        const { status } = corpo as Record<string, unknown>;
        if (typeof status !== "string" || !STATUS_VALIDOS.includes(status)) {
            return res.status(400).json({ erro: "Status inválido." });
        }

        let conexao: oracledb.Connection | undefined;
        try {
            conexao = await conectarOracle();
            const statusAtual = await buscarStatusDemanda(conexao, id, res, true);
            if (statusAtual === null) {
                return res.locals.usuario.perfil === "Administrador"
                    ? res.status(404).json({ erro: "Demanda não encontrada." })
                    : res.status(403).json({ erro: "Você não tem permissão." });
            }
            if (statusAtual === status) {
                return res.status(400).json({ erro: `A demanda já está com o status "${status}".` });
            }
            const membro = res.locals.usuario.perfil.startsWith("Membro");
            const permitidos: Record<string, string[]> = membro
                ? { Aberta: ["Em andamento"], "Em andamento": ["Em revisão"] }
                : { Aberta: ["Em andamento", "Cancelada"], "Em andamento": ["Em revisão", "Cancelada"], "Em revisão": ["Em andamento", "Concluída", "Cancelada"] };
            if (!permitidos[statusAtual]?.includes(status)) {
                return res.status(membro ? 403 : 400).json({ erro: "Transição de status não permitida para este perfil." });
            }

            await conexao.execute(
                `UPDATE DEMANDA SET status_demanda = :status, data_atualizacao = :agora
                WHERE id_demanda = :id`,
                { id, status, agora: new Date() },
                { autoCommit: true }
            );
            return res.status(200).json({ id, statusAnterior: statusAtual, status });
        } catch (erro) {
            console.error("Falha ao alterar status no Oracle.", erro);
            return res.status(503).json({ erro: "Não foi possível alterar o status no Oracle." });
        } finally {
            await fecharConexao(conexao);
        }
    });

    export default router;
