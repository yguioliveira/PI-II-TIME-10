// Autores: Guilherme Lima de Oliveira, Israel Vitor da Cunha, Luca Meira Altoé, Miguel Victor de Moraes Horcel e Pedro Henrique de Oliveira Frigeri.
import "dotenv/config";
import oracledb from "oracledb";

// Abre a conexão somente após verificar se o ambiente fornece usuário, senha e endereço do Oracle.
export async function conectarOracle() {
    const { ORACLE_USER, ORACLE_PASSWORD, ORACLE_CONNECT_STRING } = process.env;
    if (!ORACLE_USER || !ORACLE_PASSWORD || !ORACLE_CONNECT_STRING) {
        throw new Error("Configure as variáveis Oracle no backend/.env.");
    }
    return oracledb.getConnection({
        user: ORACLE_USER,
        password: ORACLE_PASSWORD,
        connectString: ORACLE_CONNECT_STRING
    });
}
