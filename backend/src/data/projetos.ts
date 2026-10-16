/*
    Autor: Miguel Victor de Moraes Horcel
    Projeto: Sistema de Acompanhamento de Demandas
    Arquivo: projetos.ts
*/

// Projetos de teste mantidos em memória para consulta e validação no cadastro.
export interface Projeto {
    id: number;
    nome: string;
}

export const projetos: Projeto[] = [
    { id: 1, nome: "TesteWeb" },
    { id: 2, nome: "Demandas API" },
    { id: 3, nome: "Portal Interno" }
];
