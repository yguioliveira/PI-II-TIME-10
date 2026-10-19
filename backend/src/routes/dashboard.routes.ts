/*
    Autor: Pedro Frigeri - Dashboard
    Projeto: Sistema de Acompanhamento de Demandas
    Arquivo: dashboard.routes.ts
*/

import { Router, Request, Response } from "express";
import { demandas } from "../data/demandas";

const router = Router();

router.get("/dashboard", (req: Request, res: Response) => {
    const parametro = req.query.diasPrazo;

    const diasPrazo = parametro === undefined
        ? 7
        : Number(parametro);

    if (
        parametro !== undefined &&
        (
            typeof parametro !== "string" ||
            !/^\d+$/.test(parametro) ||
            !Number.isInteger(diasPrazo) ||
            diasPrazo < 1 ||
            diasPrazo > 30
        )
    ) {
        return res.status(400).json({
            erro: "O período deve ser um número inteiro entre 1 e 30 dias."
        });
    }

    const status = [
        "Aberta",
        "Em andamento",
        "Em revisão",
        "Concluída",
        "Cancelada"
    ];

    const prioridades = [
        "Crítica",
        "Alta",
        "Média",
        "Baixa"
    ];

    const tipos = [
        "Tarefa",
        "Defeito",
        "Melhoria",
        "Documentação"
    ];

    const quantidadePorStatus: Record<string, number> = {};
    const quantidadePorPrioridade: Record<string, number> = {};
    const quantidadePorTipo: Record<string, number> = {};

    status.forEach((item) => {
        quantidadePorStatus[item] = demandas.filter(
            (demanda) => demanda.status === item
        ).length;
    });

    prioridades.forEach((item) => {
        quantidadePorPrioridade[item] = demandas.filter(
            (demanda) => demanda.prioridade === item
        ).length;
    });

    tipos.forEach((item) => {
        quantidadePorTipo[item] = demandas.filter(
            (demanda) => demanda.tipo === item
        ).length;
    });

    const statusEmAberto = [
        "Aberta",
        "Em andamento",
        "Em revisão"
    ];

    const demandasCriticasEmAberto = demandas.filter(
        (demanda) =>
            demanda.prioridade === "Crítica" &&
            statusEmAberto.includes(demanda.status)
    );

    const hoje = new Date();
    hoje.setUTCHours(0, 0, 0, 0);

    const limite = new Date(hoje);
    limite.setUTCDate(limite.getUTCDate() + diasPrazo);

    const demandasProximasDoPrazo = demandas.filter((demanda) => {
        if (
            !statusEmAberto.includes(demanda.status) ||
            !demanda.prazoFinalizacao
        ) {
            return false;
        }

        const prazo = new Date(
            `${demanda.prazoFinalizacao}T00:00:00.000Z`
        );

        return prazo >= hoje && prazo <= limite;
    });

    return res.status(200).json({
        totalDemandas: demandas.length,
        quantidadePorStatus,
        quantidadePorPrioridade,
        quantidadePorTipo,
        demandasCriticasEmAberto,
        demandasProximasDoPrazo
    });
});

export default router;