/*
    Autor: Guilherme Oliveira
    Projeto: Sistema de Acompanhamento de Demandas
    Arquivo: login.routes.ts
*/

import { Router } from "express";
import oracledb from "oracledb";
import { compare } from "bcryptjs";
import { conectarOracle } from "../database";
import { iniciarSessao, encerrarSessao } from "../sessao";

const router = Router();

router.post("/login", async (req, res) => {
    const { email, senha } = req.body ?? {};

    if (typeof email !== "string" || !email.trim() || typeof senha !== "string" || !senha || Buffer.byteLength(senha, "utf8") > 72) {
        return res.status(400).json({
            erro: "E-mail e senha são obrigatórios."
        });
    }

    let connection: oracledb.Connection | undefined;
    try {
    connection = await conectarOracle();
    const resultado = await connection.execute<{
        ID: number; NOME: string; EMAIL: string; PERFIL: string; SENHA_HASH: string;
    }>(
        `SELECT u.id_usuario AS id, u.nome_usuario AS nome,
                u.email_usuario AS email, u.senha_hash, p.nome AS perfil
         FROM USUARIO u JOIN PERFIL p ON p.id_perfil = u.id_perfil
         WHERE u.email_usuario = :email AND u.ativo = 'S'`,
        { email: email.trim() },
        { outFormat: oracledb.OUT_FORMAT_OBJECT, maxRows: 1 }
    );
    const usuario = resultado.rows?.[0];

    // A mesma resposta cobre usuário ausente e senha incorreta.
    if (!usuario || !(await compare(senha, usuario.SENHA_HASH))) {
        return res.status(401).json({
            erro: "E-mail ou senha inválidos."
        });
    }

    iniciarSessao(req, res, usuario.ID);
    res.set("Cache-Control", "no-store");
    return res.status(200).json({
        id: usuario.ID,
        nome: usuario.NOME,
        email: usuario.EMAIL,
        perfil: usuario.PERFIL
    });
    } catch {
        console.error("Falha na consulta de login ao Oracle.");
        return res.status(503).json({ erro: "Banco indisponível. Tente novamente mais tarde." });
    } finally {
        if (connection) {
            try { await connection.close(); } catch { console.error("Falha ao encerrar conexão Oracle."); }
        }
    }
});

router.post("/logout", (req, res) => {
    encerrarSessao(req, res);
    res.set("Cache-Control", "no-store");
    res.redirect(303, "/pages/login.html");
});

export default router;
