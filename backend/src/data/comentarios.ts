/*
    Autor: Israel Cunha - Detalhes da demanda
    Projeto: Sistema de Acompanhamento de Demandas
    Arquivo: comentarios.ts

    Define o formato de um comentário de demanda usado pela API
    (GET e POST /demandas/:id/comentarios). Os dados vêm da tabela
    COMENTARIO do Oracle, e o nome do autor é buscado na tabela USUARIO.
*/

export interface Comentario {
    id: number;                  
    demandaId: number;           
    usuarioId: number;           
    usuarioNome: string | null; 
    texto: string;               
    dataHora: string;            
}
