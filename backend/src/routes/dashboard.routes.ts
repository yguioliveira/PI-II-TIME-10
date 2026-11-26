/*
    Autor: Pedro Frigeri - Dashboard
    Projeto: Sistema de Acompanhamento de Demandas
    Arquivo: dashboard.routes.ts
*/

import { Router, Request, Response } from "express";
import oracledb from "oracledb";
import { escopo } from "../rotas-acesso";
import { conectarOracle } from "../database";
import type { Demanda } from "../data/demandas";

const router = Router();

router.get("/dashboard", async (req: Request, res: Response) => {
    const parametro = req.query.diasPrazo;

    const diasPrazo = parametro === undefined
        ? 7
        : Number(parametro);

    // O padrão é 7 dias. A API aceita de 1 a 30 dias inteiros.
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

    // Usa o filtro da listagem antes de contar. Administrador vê tudo.
    // Líder e membro veem demandas de projetos com vínculo ativo.
    // Membro também vê demandas atribuídas a ele. Demais perfis ficam sem demandas.
    let demandas: Demanda[];
    const acesso = escopo(res, "d.id_projeto", "d.id_responsavel");
    let conexao: oracledb.Connection | undefined;
    try {
        conexao = await conectarOracle();
        const resultado = await conexao.execute<Demanda>(
            `SELECT d.id_demanda AS "id", d.titulo_demanda AS "titulo",
                    NVL(d.descricao_demanda, '') AS "descricao",
                    d.tipo_demanda AS "tipo", d.prioridade_demanda AS "prioridade",
                    d.status_demanda AS "status", p.nome_projeto AS "projeto",
                    u.nome_usuario AS "responsavel",
                    TO_CHAR(d.data_criacao, 'YYYY-MM-DD"T"HH24:MI:SS') AS "dataCriacao",
                    TO_CHAR(d.prazo_finalizacao, 'YYYY-MM-DD') AS "prazoFinalizacao"
             FROM DEMANDA d JOIN PROJETO p ON p.id_projeto = d.id_projeto
             LEFT JOIN USUARIO u ON u.id_usuario = d.id_responsavel
             WHERE ${acesso.sql} ORDER BY d.id_demanda`,
            acesso.binds,
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        demandas = (resultado.rows ?? []).map(demanda => ({
            ...demanda,
            descricao: demanda.descricao ?? "",
            responsavel: demanda.responsavel ?? ""
        }));
    } catch {
        return res.status(503).json({ erro: "Não foi possível consultar as demandas no Oracle." });
    } finally {
        if (conexao) {
            try { await conexao.close(); } catch { console.error("Falha ao encerrar conexão Oracle."); }
        }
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

    // Conta as demandas visíveis por status, prioridade e tipo, incluindo categorias zeradas.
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

    // Lista demandas de prioridade Crítica com um dos status acima, com ou sem prazo.
    const demandasCriticasEmAberto = demandas.filter(
        (demanda) =>
            demanda.prioridade === "Crítica" &&
            statusEmAberto.includes(demanda.status)
    );

    // Hoje segue o calendário de São Paulo. A janela usa datas à meia-noite UTC.
    const dataHoje = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" }).format(new Date());
    const hoje = new Date(dataHoje + "T00:00:00Z");
    // Mostra demandas em aberto com prazo anterior a hoje.
    const demandasAtrasadas = demandas.filter(demanda =>
        statusEmAberto.includes(demanda.status) && Boolean(demanda.prazoFinalizacao && demanda.prazoFinalizacao < dataHoje)
    );

    const limite = new Date(hoje);
    limite.setUTCDate(limite.getUTCDate() + diasPrazo);

    // Inclui demandas em aberto com prazo de hoje até hoje + diasPrazo, inclusive.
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
        demandasProximasDoPrazo,
        demandasAtrasadas
    });
});

export default router;
