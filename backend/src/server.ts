/*
    Projeto: Sistema de Acompanhamento de Demandas
    Arquivo: server.ts
*/

import express, { Request, Response } from 'express';

const app = express();
const PORTA = 3000;

app.use(express.json());

app.get('/', (req: Request, res: Response) => {
    res.send('Servidor do Sistema de Acompanhamento de Demandas está rodando!');
});

app.listen(PORTA, () => {
    console.log(`Servidor rodando em http://localhost:${PORTA}`);
});
