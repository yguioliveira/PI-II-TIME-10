/*
    Autor: Luca Meira Altoé - Listagem de demandas
    Projeto: Sistema de Acompanhamento de Demandas
    Arquivo: demandas.routes.ts
*/

import { Router, Request, Response } from "express";
import { demandas, Demanda } from "../data/demandas";

const router = Router();

function normalizar(valor: string): string {
    return valor.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
}

function valorUnico(valor: unknown): string {
    return typeof valor === "string" ? valor : "";
}

router.get("/demandas", (req: Request, res: Response) => {
    const status = valorUnico(req.query.status);
    const prioridade = valorUnico(req.query.prioridade);
    const tipo = valorUnico(req.query.tipo);
    const responsavel = valorUnico(req.query.responsavel);
    const projeto = valorUnico(req.query.projeto);
    const busca = valorUnico(req.query.busca) || valorUnico(req.query.q);

    const statusPermitidos = ["Aberta", "Em andamento", "Em revisão", "Concluída", "Cancelada"];
    const prioridadesPermitidas = ["Crítica", "Alta", "Média", "Baixa"];
    const tiposPermitidos = ["Tarefa", "Defeito", "Melhoria", "Documentação"];

    if (status && !statusPermitidos.some((valor) => normalizar(valor) === normalizar(status))) {
        return res.status(400).json({ erro: "Status inválido. Use Aberta, Em andamento, Em revisão, Concluída ou Cancelada." });
    }

    if (prioridade && !prioridadesPermitidas.some((valor) => normalizar(valor) === normalizar(prioridade))) {
        return res.status(400).json({ erro: "Prioridade inválida. Use Crítica, Alta, Média ou Baixa." });
    }

    if (tipo && !tiposPermitidos.some((valor) => normalizar(valor) === normalizar(tipo))) {
        return res.status(400).json({ erro: "Tipo inválido. Use Tarefa, Defeito, Melhoria ou Documentação." });
    }

    let resultado = demandas.filter((demanda) => {
        const correspondeBusca = !busca ||
            normalizar(demanda.titulo).includes(normalizar(busca)) ||
            normalizar(demanda.descricao).includes(normalizar(busca));

        return correspondeBusca &&
            (!status || normalizar(demanda.status) === normalizar(status)) &&
            (!prioridade || normalizar(demanda.prioridade) === normalizar(prioridade)) &&
            (!tipo || normalizar(demanda.tipo) === normalizar(tipo)) &&
            (!responsavel || normalizar(demanda.responsavel) === normalizar(responsavel)) &&
            (!projeto || normalizar(demanda.projeto) === normalizar(projeto));
    });

    const ordenarPor = valorUnico(req.query.ordenarPor);
    const direcaoValor = valorUnico(req.query.direcao);
    const direcaoNormalizada = normalizar(direcaoValor);
    const direcao = direcaoNormalizada === "desc" ? -1 : 1;
    const prioridades: Record<string, number> = { "Crítica": 4, "Alta": 3, "Média": 2, "Baixa": 1 };
    const statusOrdem: Record<string, number> = { "Aberta": 1, "Em andamento": 2, "Em revisão": 3, "Concluída": 4, "Cancelada": 5 };

    const comparadores: Record<string, (a: Demanda, b: Demanda) => number> = {
        prioridade: (a, b) => prioridades[a.prioridade] - prioridades[b.prioridade],
        dataCriacao: (a, b) => Date.parse(a.dataCriacao) - Date.parse(b.dataCriacao),
        prazoFinalizacao: (a, b) => {
            if (a.prazoFinalizacao === null) return b.prazoFinalizacao === null ? 0 : 1;
            if (b.prazoFinalizacao === null) return -1;
            return a.prazoFinalizacao.localeCompare(b.prazoFinalizacao);
        },
        status: (a, b) => statusOrdem[a.status] - statusOrdem[b.status]
    };

    if (ordenarPor && !comparadores[ordenarPor]) {
        return res.status(400).json({ erro: "Campo de ordenação inválido. Use prioridade, dataCriacao, prazoFinalizacao ou status." });
    }

    if (direcaoValor && direcaoNormalizada !== "asc" && direcaoNormalizada !== "desc") {
        return res.status(400).json({ erro: "Direção inválida. Use asc ou desc." });
    }

    if (comparadores[ordenarPor]) {
        const comparar = comparadores[ordenarPor];
        resultado = [...resultado].sort((a, b) => direcao * comparar(a, b));
    }

    return res.status(200).json(resultado);
});

export default router;
