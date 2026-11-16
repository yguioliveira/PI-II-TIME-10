/*
    Autor: Israel Cunha - Detalhes da demanda
    Projeto: Sistema de Acompanhamento de Demandas
    Arquivo: comentarios.ts
*/

export interface Comentario {
    id: number;
    demandaId: number;
    usuarioId: number;
    usuarioNome: string | null;
    texto: string;
    dataHora: string;
}
