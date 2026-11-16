/*
    Autor: Israel Cunha - Detalhes da demanda
    Projeto: Sistema de Acompanhamento de Demandas
    Arquivo: detalhes.routes.ts
*/

import { Router, Request, Response } from "express";
import oracledb from "oracledb";
import { conectarOracle } from "../database";
import type { Demanda } from "../data/demandas";
import { comentarios, Comentario } from "../data/comentarios";
import { usuarios } from "../data/usuarios";

const router = Router();

function lerId(valor: string): number | null {
    return /^\d+$/.test(valor) ? Number(valor) : null;
}

async function demandaExiste(id: number): Promise<boolean> {
    let conexao: oracledb.Connection | undefined;
    try {
        conexao = await conectarOracle();
        const resultado = await conexao.execute<{ id: number }>(
            `SELECT id_demanda AS "id" FROM DEMANDA WHERE id_demanda = :id`,
            { id },
            { outFormat: oracledb.OUT_FORMAT_OBJECT, maxRows: 1 }
        );
        return Boolean(resultado.rows?.length);
    } finally {
        if (conexao) await conexao.close();
    }
}

function formatarComentario(comentario: Comentario) {
    const autor = usuarios.find((usuario) => usuario.id === comentario.usuarioId);
    return { ...comentario, usuarioNome: autor ? autor.nome : null };
}

router.get("/demandas/:id", async (req: Request, res: Response) => {
    const id = lerId(String(req.params.id));
    if (id === null) {
        return res.status(400).json({ erro: "O id da demanda deve ser um número inteiro." });
    }

    let conexao: oracledb.Connection | undefined;
    try {
        conexao = await conectarOracle();
        const resultado = await conexao.execute<Demanda>(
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
        const demanda = resultado.rows?.[0];
        if (!demanda) return res.status(404).json({ erro: "Demanda não encontrada." });
        return res.status(200).json(demanda);
    } catch {
        return res.status(503).json({ erro: "Não foi possível consultar a demanda no Oracle." });
    } finally {
        if (conexao) {
            try { await conexao.close(); } catch { console.error("Falha ao encerrar conexão Oracle."); }
        }
    }
});

router.get("/demandas/:id/comentarios", async (req: Request, res: Response) => {
    const id = lerId(String(req.params.id));
    if (id === null) {
        return res.status(400).json({ erro: "O id da demanda deve ser um número inteiro." });
    }

    try {
        if (!(await demandaExiste(id))) return res.status(404).json({ erro: "Demanda não encontrada." });
    } catch {
        return res.status(503).json({ erro: "Não foi possível consultar a demanda no Oracle." });
    }

    const lista = comentarios
        .filter((comentario) => comentario.demandaId === id)
        .sort((a, b) => Date.parse(a.dataHora) - Date.parse(b.dataHora))
        .map(formatarComentario);

    return res.status(200).json(lista);
});

router.post("/demandas/:id/comentarios", async (req: Request, res: Response) => {
    const id = lerId(String(req.params.id));
    if (id === null) {
        return res.status(400).json({ erro: "O id da demanda deve ser um número inteiro." });
    }

    try {
        if (!(await demandaExiste(id))) return res.status(404).json({ erro: "Demanda não encontrada." });
    } catch {
        return res.status(503).json({ erro: "Não foi possível consultar a demanda no Oracle." });
    }

    const corpo: unknown = req.body;
    if (typeof corpo !== "object" || corpo === null || Array.isArray(corpo)) {
        return res.status(400).json({ erro: "O corpo da requisição deve ser um objeto JSON." });
    }

    const { texto, usuarioId } = corpo as Record<string, unknown>;

    if (typeof texto !== "string" || !texto.trim()) {
        return res.status(400).json({ erro: "O texto do comentário é obrigatório e não pode ficar vazio." });
    }

    if (typeof usuarioId !== "number" || !Number.isInteger(usuarioId)) {
        return res.status(400).json({ erro: "O usuário do comentário é obrigatório (usuarioId numérico)." });
    }

    if (!usuarios.some((usuario) => usuario.id === usuarioId)) {
        return res.status(400).json({ erro: "O usuário informado não existe." });
    }

    const novoComentario: Comentario = {
        id: Math.max(0, ...comentarios.map((item) => item.id)) + 1,
        demandaId: id,
        usuarioId,
        texto: texto.trim(),
        dataHora: new Date().toISOString()
    };

    comentarios.push(novoComentario);
    return res.status(201).json(formatarComentario(novoComentario));
});

export default router;
