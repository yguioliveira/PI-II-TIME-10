/*
    Autor: Luca Meira Altoé- Listagem de demandas
    Projeto: Sistema de Acompanhamento de Demandas
    Arquivo: demandas.ts
*/

/* Formato das demandas retornadas pela API. Os registros ficam no Oracle. */
export interface Demanda {
    id: number;
    titulo: string;
    descricao: string;
    tipo: "Tarefa" | "Defeito" | "Melhoria" | "Documentação";
    prioridade: "Crítica" | "Alta" | "Média" | "Baixa";
    status: "Aberta" | "Em andamento" | "Em revisão" | "Concluída" | "Cancelada";
    projeto: string;
    responsavel: string;
    dataCriacao: string;
    dataAtualizacao?: string;
    prazoFinalizacao: string | null;
}
