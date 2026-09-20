import express from 'express';

const app = express();

app.listen(3000, () => {
  console.log('Server está ativo na porta 3000');
});

app.get('/', (req, res) => {
    res.send('Bem-vindo ao Gerenciador de Demandas!');
});
