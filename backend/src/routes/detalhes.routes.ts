/*
    Autor: Israel Cunha - Detalhes da demanda
    Projeto: Sistema de Acompanhamento de Demandas
    Arquivo: detalhes.routes.ts
*/

import { Router, Request, Response } from "express";
import { demandas, Demanda } from "../data/demandas";
import { comentarios, Comentario } from "../data/comentarios";
import { usuarios } from "../data/usuarios";

const router = Router();

function lerId(valor: string): number | null {
    return /^\d+$/.test(valor) ? Number(valor) : null;
}

function buscarDemanda(id: number): Demanda | undefined {
    return demandas.find((demanda) => demanda.id === id);
}

function formatarComentario(comentario: Comentario) {
    const autor = usuarios.find((usuario) => usuario.id === comentario.usuarioId);
    return { ...comentario, usuarioNome: autor ? autor.nome : null };
}

router.get("/demandas/:id", (req: Request, res: Response) => {
    const id = lerId(String(req.params.id));
    if (id === null) {
        return res.status(400).json({ erro: "O id da demanda deve ser um número inteiro." });
    }

    const demanda = buscarDemanda(id);
    if (!demanda) {
        return res.status(404).json({ erro: "Demanda não encontrada." });
    }

    return res.status(200).json(demanda);
});

router.get("/demandas/:id/comentarios", (req: Request, res: Response) => {
    const id = lerId(String(req.params.id));
    if (id === null) {
        return res.status(400).json({ erro: "O id da demanda deve ser um número inteiro." });
    }

    if (!buscarDemanda(id)) {
        return res.status(404).json({ erro: "Demanda não encontrada." });
    }

    const lista = comentarios
        .filter((comentario) => comentario.demandaId === id)
        .sort((a, b) => Date.parse(a.dataHora) - Date.parse(b.dataHora))
        .map(formatarComentario);

    return res.status(200).json(lista);
});

router.post("/demandas/:id/comentarios", (req: Request, res: Response) => {
    const id = lerId(String(req.params.id));
    if (id === null) {
        return res.status(400).json({ erro: "O id da demanda deve ser um número inteiro." });
    }

    if (!buscarDemanda(id)) {
        return res.status(404).json({ erro: "Demanda não encontrada." });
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
