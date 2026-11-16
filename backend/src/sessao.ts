/*
    Responsável: Guilherme Lima de Oliveira
    Sessões de autenticação do backend.
*/
import { randomBytes } from "node:crypto";
import type { Request, Response } from "express";

const nomeCookie = "pi_sessao";
const duracao = 8 * 60 * 60 * 1000;
const sessoes = new Map<string, { usuarioId: number; expiraEm: number }>();
const opcoes = { httpOnly: true, sameSite: "strict" as const, path: "/" };

// Remove sessões expiradas, inclusive quando o usuário fecha o navegador.
setInterval(() => {
    for (const [chave, sessao] of sessoes) {
        if (sessao.expiraEm <= Date.now()) sessoes.delete(chave);
    }
}, 60_000).unref();

function chaveSessao(req: Request) {
    return req.headers.cookie?.split(";").map(item => item.trim())
        .find(item => item.startsWith(nomeCookie + "="))?.slice(nomeCookie.length + 1);
}

export function usuarioAutenticado(req: Request) {
    const chave = chaveSessao(req);
    const sessao = chave ? sessoes.get(chave) : undefined;
    return sessao && sessao.expiraEm > Date.now() ? sessao.usuarioId : undefined;
}

export function iniciarSessao(req: Request, res: Response, usuarioId: number) {
    const anterior = chaveSessao(req);
    if (anterior) sessoes.delete(anterior);
    const chave = randomBytes(32).toString("hex");
    sessoes.set(chave, { usuarioId, expiraEm: Date.now() + duracao });
    res.cookie(nomeCookie, chave, { ...opcoes, maxAge: duracao, secure: req.secure });
}

export function encerrarSessao(req: Request, res: Response) {
    const chave = chaveSessao(req);
    if (chave) sessoes.delete(chave);
    res.clearCookie(nomeCookie, { ...opcoes, secure: req.secure });
}
