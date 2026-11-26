/*
    Autor: Miguel Victor de Moraes Horcel
    Projeto: Sistema de Acompanhamento de Demandas
    Arquivo: usuarios.routes.ts
*/

import { Router, Request, Response } from "express";
import oracledb from "oracledb";
import { conectarOracle } from "../database";

const router = Router();

// Lista os usuários ativos no Oracle sem retornar informações de senha.
router.get("/usuarios", async (_req: Request, res: Response) => {
    if (res.locals.usuario.perfil !== "Administrador") {
        return res.status(403).json({ erro: "A lista de usuários é restrita a administradores." });
    }
    let conexao: oracledb.Connection | undefined;
    try {
        conexao = await conectarOracle();
        const resultado = await conexao.execute(
            `SELECT u.id_usuario AS "id", u.nome_usuario AS "nome",
                    u.email_usuario AS "email", p.nome AS "perfil"
             FROM USUARIO u JOIN PERFIL p ON p.id_perfil = u.id_perfil
             WHERE u.ativo = 'S' ORDER BY u.nome_usuario`,
            [], { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        return res.status(200).json(resultado.rows ?? []);
    } catch (erro) {
        console.error("Falha ao consultar usuários no Oracle.", erro);
        return res.status(503).json({ erro: "Não foi possível consultar os usuários no Oracle." });
    } finally {
        if (conexao) {
            try { await conexao.close(); } catch { console.error("Falha ao encerrar conexão Oracle."); }
        }
    }
});

export default router;
