/*
    Autores: Luca Meira Altoé (listagem de demandas) e Miguel Victor de Moraes Horcel (cadastro de demandas e projetos)
    Projeto: Sistema de Acompanhamento de Demandas
    Arquivo: demandas.routes.ts
*/

import { Router, Request, Response } from "express";
import { demandas, Demanda } from "../data/demandas";
import { projetos } from "../data/projetos";
import { usuarios } from "../data/usuarios";

const router = Router();

// Lista os projetos de teste disponíveis para vincular às demandas.
router.get("/projetos", (_req: Request, res: Response) => {
    return res.status(200).json(projetos);
});

// Cadastra uma demanda validando os dados relacionados mantidos em memória.
router.post("/demandas", (req: Request, res: Response) => {
    const corpo: unknown = req.body;
    if (typeof corpo !== "object" || corpo === null || Array.isArray(corpo)) {
        return res.status(400).json({ erro: "O corpo da requisição deve ser um objeto JSON." });
    }

    const dados = corpo as Record<string, unknown>;
    const { titulo, descricao, tipo, prioridade, projeto, responsavel, prazoFinalizacao } = dados;
    const tiposPermitidos = ["Tarefa", "Defeito", "Melhoria", "Documentação"];
    const prioridadesPermitidas = ["Crítica", "Alta", "Média", "Baixa"];

    if (typeof titulo !== "string" || !titulo.trim()) {
        return res.status(400).json({ erro: "O título é obrigatório e deve ser um texto não vazio." });
    }
    if (typeof descricao !== "string" || !descricao.trim()) {
        return res.status(400).json({ erro: "A descrição é obrigatória e deve ser um texto não vazio." });
    }
    if (typeof tipo !== "string" || !tiposPermitidos.includes(tipo)) {
        return res.status(400).json({ erro: "Tipo inválido. Use Tarefa, Defeito, Melhoria ou Documentação." });
    }
    if (typeof prioridade !== "string" || !prioridadesPermitidas.includes(prioridade)) {
        return res.status(400).json({ erro: "Prioridade inválida. Use Crítica, Alta, Média ou Baixa." });
    }
    if (typeof projeto !== "string" || !projetos.some((item) => item.nome === projeto)) {
        return res.status(400).json({ erro: "O projeto informado não existe." });
    }
    if (responsavel !== undefined && responsavel !== "" &&
        (typeof responsavel !== "string" || !usuarios.some((usuario) => usuario.nome === responsavel))) {
        return res.status(400).json({ erro: "O responsável informado não existe. Use um usuário cadastrado ou deixe o campo vazio." });
    }
    if (prazoFinalizacao !== undefined && prazoFinalizacao !== null && prazoFinalizacao !== "") {
        const dataValida = typeof prazoFinalizacao === "string" && /^\d{4}-\d{2}-\d{2}$/.test(prazoFinalizacao) &&
            !Number.isNaN(Date.parse(`${prazoFinalizacao}T00:00:00Z`)) &&
            new Date(`${prazoFinalizacao}T00:00:00Z`).toISOString().slice(0, 10) === prazoFinalizacao;
        if (!dataValida) {
            return res.status(400).json({ erro: "Prazo inválido. Informe uma data existente no formato AAAA-MM-DD." });
        }
    }

    const agora = new Date().toISOString();
    const demandaCriada: Demanda & { dataAtualizacao: string } = {
        id: Math.max(0, ...demandas.map((item) => item.id)) + 1,
        titulo: titulo.trim(),
        descricao: descricao.trim(),
        tipo: tipo as Demanda["tipo"],
        prioridade: prioridade as Demanda["prioridade"],
        status: "Aberta",
        projeto: projeto as string,
        responsavel: typeof responsavel === "string" ? responsavel : "",
        dataCriacao: agora,
        dataAtualizacao: agora,
        prazoFinalizacao: typeof prazoFinalizacao === "string" && prazoFinalizacao ? prazoFinalizacao : null
    };

    // O status e as datas vêm do servidor, independentemente de valores enviados pelo cliente.
    demandas.push(demandaCriada);
    return res.status(201).json(demandaCriada);
});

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
