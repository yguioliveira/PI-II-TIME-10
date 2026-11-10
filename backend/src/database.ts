import "dotenv/config";
import oracledb from "oracledb";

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
