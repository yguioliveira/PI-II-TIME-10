/* Autor: Guilherme Lima de Oliveira. Filtra dados pelos vínculos da sessão. */
import type { Response } from "express";

export function escopo(res: Response, projeto: string, responsavel?: string): {
    sql: string; binds: Record<string, number>;
} {
    const { id, perfil } = res.locals.usuario;
    if (perfil === "Administrador") return { sql: "1 = 1", binds: {} };
    if (perfil !== "Líder de Projeto" && perfil !== "Membro" && perfil !== "Membro da Equipe") {
        return { sql: "1 = 0", binds: {} };
    }
    const atribuida = perfil.startsWith("Membro") && responsavel ? ` OR ${responsavel} = :acessoId` : "";
    return {
        sql: `(EXISTS (SELECT 1 FROM PARTICIPACAO_PROJETO ap
                    WHERE ap.id_projeto = ${projeto} AND ap.id_usuario = :acessoId
                      AND ap.ativo = 'S')${atribuida})`,
        binds: { acessoId: id }
    };
}
