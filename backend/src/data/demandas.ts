/*
    Autor: Luca Meira Altoé- Listagem de demandas
    Projeto: Sistema de Acompanhamento de Demandas
    Arquivo: demandas.ts
*/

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
    prazoFinalizacao: string | null;
}

export const demandas: Demanda[] = [
    { id: 1, titulo: "Corrigir falha no login", descricao: "A autenticação falha quando o e-mail contém letras maiúsculas.", tipo: "Defeito", prioridade: "Crítica", status: "Aberta", projeto: "TesteWeb", responsavel: "Desenvolvedor", dataCriacao: "2026-10-01T09:00:00.000Z", prazoFinalizacao: "2026-10-20" },
    { id: 2, titulo: "Criar documentação da API", descricao: "Documentar as rotas e os exemplos de requisição da API.", tipo: "Documentação", prioridade: "Média", status: "Em andamento", projeto: "TesteWeb", responsavel: "Membro da Equipe", dataCriacao: "2026-10-02T10:30:00.000Z", prazoFinalizacao: "2026-10-28" },
    { id: 3, titulo: "Adicionar filtro por projeto", descricao: "Permitir que a listagem mostre demandas de um projeto selecionado.", tipo: "Melhoria", prioridade: "Alta", status: "Em revisão", projeto: "Demandas API", responsavel: "Líder de Projeto", dataCriacao: "2026-10-03T13:15:00.000Z", prazoFinalizacao: "2026-10-22" },
    { id: 4, titulo: "Implementar paginação", descricao: "Exibir resultados da listagem em páginas menores.", tipo: "Tarefa", prioridade: "Baixa", status: "Concluída", projeto: "Demandas API", responsavel: "Desenvolvedor", dataCriacao: "2026-09-25T08:00:00.000Z", prazoFinalizacao: "2026-10-05" },
    { id: 5, titulo: "Ajustar validação de cadastro", descricao: "Impedir o envio de campos obrigatórios vazios.", tipo: "Defeito", prioridade: "Alta", status: "Cancelada", projeto: "Portal Interno", responsavel: "Membro da Equipe", dataCriacao: "2026-09-28T11:45:00.000Z", prazoFinalizacao: null },
    { id: 6, titulo: "Melhorar contraste dos botões", descricao: "Aumentar o contraste dos botões para melhorar a leitura.", tipo: "Melhoria", prioridade: "Baixa", status: "Aberta", projeto: "Portal Interno", responsavel: "", dataCriacao: "2026-10-04T14:00:00.000Z", prazoFinalizacao: "2026-11-10" },
    { id: 7, titulo: "Revisar consulta de demandas", descricao: "Verificar o retorno da consulta para demandas sem responsável.", tipo: "Tarefa", prioridade: "Média", status: "Em andamento", projeto: "TesteWeb", responsavel: "Líder de Projeto", dataCriacao: "2026-10-05T16:20:00.000Z", prazoFinalizacao: null },
    { id: 8, titulo: "Corrigir exibição de prazo", descricao: "Resolver diferença de um dia na data apresentada na tela.", tipo: "Defeito", prioridade: "Crítica", status: "Em revisão", projeto: "Portal Interno", responsavel: "Desenvolvedor", dataCriacao: "2026-10-06T09:10:00.000Z", prazoFinalizacao: "2026-10-18" },
    { id: 9, titulo: "Atualizar guia do usuário", descricao: "Explicar como filtrar e ordenar as demandas cadastradas.", tipo: "Documentação", prioridade: "Média", status: "Concluída", projeto: "TesteWeb", responsavel: "Membro da Equipe", dataCriacao: "2026-09-20T12:00:00.000Z", prazoFinalizacao: "2026-10-02" },
    { id: 10, titulo: "Criar busca por descrição", descricao: "Localizar uma demanda por palavras presentes na descrição.", tipo: "Tarefa", prioridade: "Alta", status: "Aberta", projeto: "Demandas API", responsavel: "", dataCriacao: "2026-10-07T17:40:00.000Z", prazoFinalizacao: "2026-10-30" }
];
