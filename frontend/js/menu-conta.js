/* Autor: Guilherme Lima de Oliveira. Mostra a conta autenticada no menu. */
async function mostrarContaNoMenu() {
    const identidade = document.querySelector(".menu-conta-identidade");
    if (!identidade) return;

    try {
        const resposta = await fetch("/sessao", { cache: "no-store" });
        if (resposta.status === 401) {
            window.location.replace("/pages/login.html");
            return;
        }
        if (!resposta.ok) return;

        const usuario = await resposta.json();
        identidade.querySelector(".menu-conta-nome").textContent = usuario.nome;
        identidade.querySelector(".menu-conta-perfil").textContent = usuario.perfil;
        identidade.hidden = false;
        return usuario;
    } catch {
        // Uma falha temporária na consulta mantém o menu e o botão Sair disponíveis.
    }
}

const permissaoGestor = mostrarContaNoMenu()
    .then((usuario) => ["Administrador", "Líder de Projeto"].includes(usuario?.perfil));

permissaoGestor.then((permitido) => {
    document.querySelectorAll("[data-acao-gestor]").forEach((acao) => {
        acao.hidden = !permitido;
    });
});

// As telas usam o mesmo destino após uma negativa de acesso.
function redirecionarSeProibido(resposta) {
    if (resposta.status !== 403) return false;
    window.location.replace("/pages/dashboard.html?aviso=sem-permissao");
    return true;
}

function avisoDeAtraso(demanda) {
    const hoje = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" }).format(new Date());
    const pendente = ["Aberta", "Em andamento", "Em revisão"].includes(demanda.status);
    return pendente && demanda.prazoFinalizacao && demanda.prazoFinalizacao < hoje ? " · Atrasada" : "";
}

const avisoUrl = new URL(window.location.href);
if (avisoUrl.searchParams.get("aviso") === "sem-permissao") {
    const aviso = document.createElement("p");
    aviso.className = "aviso-permissao";
    aviso.setAttribute("role", "alert");
    aviso.textContent = "Você não tem permissão.";
    document.querySelector("main")?.prepend(aviso);
    avisoUrl.searchParams.delete("aviso");
    history.replaceState(null, "", avisoUrl);
}
