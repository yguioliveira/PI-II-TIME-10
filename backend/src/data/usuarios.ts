export interface Usuario {
    id: number;
    nome: string;
    email: string;
    senha: string;
    perfil: string;
}

export const usuarios: Usuario[] = [
    {
        id: 1,
        nome: "Administrador",
        email: "admin@teste.com",
        senha: "123456",
        perfil: "Administrador"
    },
    {
        id: 2,
        nome: "Líder de Projeto",
        email: "lider@teste.com",
        senha: "123456",
        perfil: "Líder de Projeto"
    },
    {
        id: 3,
        nome: "Membro da Equipe",
        email: "membro@teste.com",
        senha: "123456",
        perfil: "Membro da Equipe"
    }
];
