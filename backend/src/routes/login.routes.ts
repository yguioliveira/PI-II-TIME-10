/*
    Autor: Guilherme Oliveira
    Projeto: Sistema de Acompanhamento de Demandas
    Arquivo: login.routes.ts
*/

import { Router } from "express";
import { usuarios } from "../data/usuarios";

const router = Router();

router.post("/login", (req, res) => {
    const { email, senha } = req.body;

    if (!email || !senha) {
        return res.status(400).json({
            erro: "E-mail e senha são obrigatórios."
        });
    }

    const usuario = usuarios.find(
        (usuario) => usuario.email === email && usuario.senha === senha
    );

    if (!usuario) {
        return res.status(401).json({
            erro: "E-mail ou senha inválidos."
        });
    }

    return res.status(200).json({
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        perfil: usuario.perfil
    });
});

export default router;
