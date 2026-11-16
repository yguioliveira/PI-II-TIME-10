-- Projeto Integrador II - Time 10
-- Dados fictícios de demonstração. Execute uma vez após criar as tabelas.
-- IDs gerados pelo Oracle são recuperados para preservar os vínculos.
WHENEVER SQLERROR EXIT SQL.SQLCODE ROLLBACK

DECLARE
    v_admin PERFIL.id_perfil%TYPE;
    v_lider PERFIL.id_perfil%TYPE;
    v_membro PERFIL.id_perfil%TYPE;
    v_ana USUARIO.id_usuario%TYPE;
    v_bruno USUARIO.id_usuario%TYPE;
    v_camila USUARIO.id_usuario%TYPE;
    v_portal PROJETO.id_projeto%TYPE;
    v_suporte PROJETO.id_projeto%TYPE;
    v_boletim DEMANDA.id_demanda%TYPE;
    v_filtro DEMANDA.id_demanda%TYPE;
    v_guia DEMANDA.id_demanda%TYPE;
BEGIN
    INSERT INTO PERFIL (nome) VALUES ('Administrador') RETURNING id_perfil INTO v_admin;
    INSERT INTO PERFIL (nome) VALUES ('Líder de Projeto') RETURNING id_perfil INTO v_lider;
    INSERT INTO PERFIL (nome) VALUES ('Membro') RETURNING id_perfil INTO v_membro;

    INSERT INTO USUARIO (id_perfil, nome_usuario, email_usuario, senha_hash, ativo)
    VALUES (v_admin, 'Ana Martins', 'admin.demo@pi.example', '$2b$12$RypZ0DyuAlNhlaG6h.M0euzKHuICWlad.A0sy1NU2kcDbjXSorezq', 'S')
    RETURNING id_usuario INTO v_ana;
    INSERT INTO USUARIO (id_perfil, nome_usuario, email_usuario, senha_hash, ativo)
    VALUES (v_lider, 'Bruno Costa', 'lider.demo@pi.example', '$2b$12$iip0wOFTJXvzE7jkquiqTOzazxsOOd/JlfJotVDavliGxyThTjxUK', 'S')
    RETURNING id_usuario INTO v_bruno;
    INSERT INTO USUARIO (id_perfil, nome_usuario, email_usuario, senha_hash, ativo)
    VALUES (v_membro, 'Camila Souza', 'membro.demo@pi.example', '$2b$12$9hM/s1PGxR0ZnU.OAsU/B.qg5Aox0Rzd7mOyLaA6M8Xe2YZXXT1s6', 'S')
    RETURNING id_usuario INTO v_camila;
    INSERT INTO USUARIO (id_perfil, nome_usuario, email_usuario, senha_hash, ativo)
    VALUES (v_membro, 'Diego Lima', 'inativo.demo@pi.example', '$2b$12$SChbQT4nReS2UIoOaslO8OKEbsw2oLsa4MVHD0xroDO1Vt9smS/lK', 'N');

    INSERT INTO PROJETO (nome_projeto, descricao)
    VALUES ('DEMO - Portal Acadêmico', 'Portal para estudantes') RETURNING id_projeto INTO v_portal;
    INSERT INTO PROJETO (nome_projeto, descricao)
    VALUES ('DEMO - Central de Suporte', 'Acompanhamento de chamados') RETURNING id_projeto INTO v_suporte;

    INSERT INTO PARTICIPACAO_PROJETO (id_usuario, id_projeto) VALUES (v_ana, v_portal);
    INSERT INTO PARTICIPACAO_PROJETO (id_usuario, id_projeto) VALUES (v_ana, v_suporte);
    INSERT INTO PARTICIPACAO_PROJETO (id_usuario, id_projeto) VALUES (v_bruno, v_portal);
    INSERT INTO PARTICIPACAO_PROJETO (id_usuario, id_projeto) VALUES (v_camila, v_portal);
    INSERT INTO PARTICIPACAO_PROJETO (id_usuario, id_projeto) VALUES (v_camila, v_suporte);

    INSERT INTO DEMANDA (id_projeto, id_responsavel, titulo_demanda, descricao_demanda,
                         tipo_demanda, prioridade_demanda, status_demanda, prazo_finalizacao)
    VALUES (v_portal, v_camila, 'Corrigir erro ao abrir boletim', 'Investigar a falha ao carregar notas.',
            'Defeito', 'Crítica', 'Aberta', TRUNC(SYSDATE) + 2)
    RETURNING id_demanda INTO v_boletim;
    INSERT INTO DEMANDA (id_projeto, id_responsavel, titulo_demanda, descricao_demanda,
                         tipo_demanda, prioridade_demanda, status_demanda, prazo_finalizacao)
    VALUES (v_portal, v_bruno, 'Criar filtro por semestre', 'Filtrar as disciplinas por semestre.',
            'Melhoria', 'Alta', 'Em andamento', TRUNC(SYSDATE) + 5)
    RETURNING id_demanda INTO v_filtro;
    INSERT INTO DEMANDA (id_projeto, id_responsavel, titulo_demanda, descricao_demanda,
                         tipo_demanda, prioridade_demanda, status_demanda, prazo_finalizacao)
    VALUES (v_portal, v_camila, 'Documentar acesso ao portal', 'Escrever o guia de primeiro acesso.',
            'Documentação', 'Média', 'Em revisão', TRUNC(SYSDATE) + 9)
    RETURNING id_demanda INTO v_guia;
    INSERT INTO DEMANDA (id_projeto, id_responsavel, titulo_demanda, descricao_demanda,
                         tipo_demanda, prioridade_demanda, status_demanda)
    VALUES (v_suporte, v_camila, 'Organizar categorias dos chamados', 'Padronizar as categorias do suporte.',
            'Tarefa', 'Baixa', 'Concluída');
    INSERT INTO DEMANDA (id_projeto, titulo_demanda, descricao_demanda,
                         tipo_demanda, prioridade_demanda, status_demanda)
    VALUES (v_suporte, 'Avaliar notificação por e-mail', 'Avaliar o envio de avisos sobre chamados.',
            'Melhoria', 'Média', 'Cancelada');

    INSERT INTO COMENTARIO (id_demanda, id_usuario, texto)
    VALUES (v_boletim, v_camila, 'Consegui reproduzir a falha ao abrir o boletim.');
    INSERT INTO COMENTARIO (id_demanda, id_usuario, texto)
    VALUES (v_guia, v_bruno, 'O guia está pronto para revisão.');
    INSERT INTO HISTORICO_DEMANDA (id_demanda, id_usuario, campo_alterado, valor_anterior, valor_novo)
    VALUES (v_filtro, v_bruno, 'status_demanda', 'Aberta', 'Em andamento');
END;
/
COMMIT;
