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
        nome: "Usuário Teste",
        email: "usuario@teste.com",
        senha: "123456",
        perfil: "Usuário"
    }
];
