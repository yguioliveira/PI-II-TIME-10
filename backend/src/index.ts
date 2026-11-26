// Autores: Guilherme Lima de Oliveira, Israel Vitor da Cunha, Luca Meira Altoé, Miguel Victor de Moraes Horcel e Pedro Henrique de Oliveira Frigeri.
import express from "express";
import path from "node:path";
import loginRoutes from "./routes/login.routes";
import sessaoRoutes, { carregarUsuario } from "./routes/sessao.routes";
import usuariosRoutes from "./routes/usuarios.routes";
import demandasRoutes from "./routes/demandas.routes";
import dashboardRoutes from "./routes/dashboard.routes";
import detalhesRoutes from "./routes/detalhes.routes";
import { usuarioAutenticado } from "./sessao";

const app = express();

app.use(express.json());
app.use(loginRoutes);

// A página de login e seus recursos podem ser carregados sem sessão.
app.use((req, res, next) => {
    const caminho = req.path.toLowerCase();
    const recursoPublico = ["/pages/login.html", "/css/login.css", "/css/variaveis.css", "/js/login.js"]
        .includes(caminho);
    if (recursoPublico && (req.method === "GET" || req.method === "HEAD")) return next();

    res.set("Cache-Control", "no-store");
    if (usuarioAutenticado(req) !== undefined) return next();
    if ((req.method === "GET" || req.method === "HEAD") && (caminho === "/" || caminho.startsWith("/pages/"))) {
        return res.redirect("/pages/login.html");
    }
    return res.status(401).json({ erro: "Faça login para continuar." });
});

app.use(express.static(path.resolve(__dirname, "../../frontend")));
app.use(carregarUsuario);
app.use(sessaoRoutes);
app.use(usuariosRoutes);
app.use(demandasRoutes);
app.use(dashboardRoutes);
app.use(detalhesRoutes);

app.listen(3000, () => {
    console.log("Servidor rodando na porta 3000");
})
