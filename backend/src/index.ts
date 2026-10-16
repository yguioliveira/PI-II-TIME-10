import express from "express";
import loginRoutes from "./routes/login.routes";
import usuariosRoutes from "./routes/usuarios.routes";
import demandasRoutes from "./routes/demandas.routes";

const app = express();

app.use(express.json());

app.use(loginRoutes);
app.use(usuariosRoutes);
app.use(demandasRoutes);

app.listen(3000, () => {
    console.log("Servidor rodando na porta 3000");
});

