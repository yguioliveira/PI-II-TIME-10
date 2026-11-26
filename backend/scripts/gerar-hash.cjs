// Autor: Guilherme Lima de Oliveira.
// Recebe a senha pela entrada padrão, evitando colocá-la em argumentos do comando.
const { hash } = require("bcryptjs");
let entrada = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (parte) => { entrada += parte; });
process.stdin.on("end", async () => {
    const senha = entrada.replace(/\r?\n$/, "");
    if (senha.length < 8 || !/[A-Z]/.test(senha) || !/[a-z]/.test(senha) ||
        !/[0-9]/.test(senha) || !/[^A-Za-z0-9\s]/.test(senha) ||
        Buffer.byteLength(senha, "utf8") > 72) {
        console.error("Use 8 caracteres ou mais, maiúscula, minúscula, número e especial; máximo 72 bytes.");
        process.exitCode = 1;
        return;
    }
    console.log(await hash(senha, 12));
});
