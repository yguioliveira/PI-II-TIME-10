/*
    Autor: Guilherme Oliveira
    Projeto: Sistema de Acompanhamento de Demandas
    Arquivo: usuarios.routes.ts
*/

import { Router } from "express";
import { usuarios } from "../data/usuarios";

const router = Router();

// Lista os dados dos usuarios sem incluir suas senhas.
router.get("/usuarios", (req, res) => {
    const usuariosSemSenha = usuarios.map((usuario) => ({
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        perfil: usuario.perfil
    }));

    return res.status(200).json(usuariosSemSenha);
});

export default router;
