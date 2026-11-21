/* Autor: Guilherme Lima de Oliveira. Validação do usuário da sessão. */
import type { NextFunction, Request, Response } from "express";
import { Router } from "express";
import oracledb from "oracledb";
import { conectarOracle } from "../database";
import { usuarioAutenticado, encerrarSessao } from "../sessao";

const router = Router();

// Consulta a conta atual no Oracle em vez de confiar em dados do navegador.
export async function carregarUsuario(req: Request, res: Response, next: NextFunction) {
    const id = usuarioAutenticado(req);
    if (id === undefined) return res.status(401).json({ erro: "Faça login para continuar." });
    let conexao: oracledb.Connection | undefined;
    try {
        conexao = await conectarOracle();
        const resultado = await conexao.execute<{ id: number; nome: string; email: string; perfil: string }>(
            `SELECT u.id_usuario AS "id", u.nome_usuario AS "nome",
                    u.email_usuario AS "email", p.nome AS "perfil"
             FROM USUARIO u JOIN PERFIL p ON p.id_perfil = u.id_perfil
             WHERE u.id_usuario = :id AND u.ativo = 'S'`,
            { id }, { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        const usuario = resultado.rows?.[0];
        if (!usuario) {
            encerrarSessao(req, res);
            return res.status(401).json({ erro: "Sua conta não está ativa." });
        }
        if (!["Administrador", "Líder de Projeto", "Membro", "Membro da Equipe"].includes(usuario.perfil)) {
            return res.status(403).json({ erro: "Perfil sem acesso ao sistema." });
        }
        res.locals.usuario = usuario;
    } catch {
        return res.status(503).json({ erro: "Não foi possível verificar a sessão." });
    } finally {
        if (conexao) {
            try { await conexao.close(); } catch { console.error("Falha ao fechar conexão Oracle."); }
        }
    }
    return next();
}

router.get("/sessao", (_req, res) => {
    res.json(res.locals.usuario);
});

export default router;
