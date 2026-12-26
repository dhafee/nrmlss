import postgres from "postgres";
import { readFile } from "node:fs/promises";

const database = new URL(process.env.DATABASE_URL);
if (!["localhost", "127.0.0.1"].includes(database.hostname)) throw Error("Expected a local database");
const sql = postgres(database.href, { max: 1 });
try {
  const ddl = await readFile(new URL("ask-history.sql", import.meta.url), "utf8");
  await sql.begin(async tx => { await tx.unsafe(ddl).simple(); });
  console.log("Local conversation history ready");
} finally {
  await sql.end();
}
