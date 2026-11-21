-- Autor: Guilherme Lima de Oliveira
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
    v_segundo_lider USUARIO.id_usuario%TYPE;
    v_segundo_membro USUARIO.id_usuario%TYPE;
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

    INSERT INTO USUARIO (id_perfil, nome_usuario, email_usuario, senha_hash)
    VALUES (v_lider, 'Elisa Rocha', 'lider.suporte.demo@pi.example', '$2b$12$iip0wOFTJXvzE7jkquiqTOzazxsOOd/JlfJotVDavliGxyThTjxUK')
    RETURNING id_usuario INTO v_segundo_lider;
    INSERT INTO USUARIO (id_perfil, nome_usuario, email_usuario, senha_hash)
    VALUES (v_membro, 'Felipe Alves', 'membro.suporte.demo@pi.example', '$2b$12$9hM/s1PGxR0ZnU.OAsU/B.qg5Aox0Rzd7mOyLaA6M8Xe2YZXXT1s6')
    RETURNING id_usuario INTO v_segundo_membro;

    INSERT INTO PROJETO (nome_projeto, descricao)
    VALUES ('DEMO - Portal Acadêmico', 'Portal para estudantes') RETURNING id_projeto INTO v_portal;
    INSERT INTO PROJETO (nome_projeto, descricao)
    VALUES ('DEMO - Central de Suporte', 'Acompanhamento de chamados') RETURNING id_projeto INTO v_suporte;

    INSERT INTO PARTICIPACAO_PROJETO (id_usuario, id_projeto) VALUES (v_ana, v_portal);
    INSERT INTO PARTICIPACAO_PROJETO (id_usuario, id_projeto) VALUES (v_ana, v_suporte);
    INSERT INTO PARTICIPACAO_PROJETO (id_usuario, id_projeto) VALUES (v_bruno, v_portal);
    INSERT INTO PARTICIPACAO_PROJETO (id_usuario, id_projeto) VALUES (v_camila, v_portal);
    INSERT INTO PARTICIPACAO_PROJETO (id_usuario, id_projeto) VALUES (v_segundo_membro, v_suporte);
    INSERT INTO PARTICIPACAO_PROJETO (id_usuario, id_projeto) VALUES (v_segundo_lider, v_suporte);

    -- Demandas, comentários e histórico serão criados usando a aplicação.
END;
/
COMMIT;
