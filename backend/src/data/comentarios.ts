/*
    Autor: Israel Cunha - Detalhes da demanda
    Projeto: Sistema de Acompanhamento de Demandas
    Arquivo: comentarios.ts
*/

export interface Comentario {
    id: number;
    demandaId: number;
    usuarioId: number;
    texto: string;
    dataHora: string; 
}

export const comentarios: Comentario[] = [
    { id: 1, demandaId: 1, usuarioId: 2, texto: "Consegui reproduzir o erro usando um e-mail com letra maiúscula.", dataHora: "2026-10-01T10:15:00.000Z" },
    { id: 2, demandaId: 1, usuarioId: 3, texto: "Vou analisar a comparação de e-mails ainda hoje.", dataHora: "2026-10-01T14:40:00.000Z" },
    { id: 3, demandaId: 2, usuarioId: 3, texto: "Documentação das rotas de login e usuários já está escrita.", dataHora: "2026-10-03T09:05:00.000Z" },
    { id: 4, demandaId: 3, usuarioId: 1, texto: "Filtro revisado e aprovado para integração.", dataHora: "2026-10-04T16:30:00.000Z" },
    { id: 5, demandaId: 8, usuarioId: 2, texto: "A diferença de um dia vem da conversão de fuso horário.", dataHora: "2026-10-07T11:20:00.000Z" }
];
