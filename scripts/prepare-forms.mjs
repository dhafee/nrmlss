import { readFile } from "node:fs/promises";
import postgres from "postgres";
import { formErrorCode } from "../src/lib/form-errors.mjs";

export async function prepareForms(sql) {
  const scripts = await Promise.all(["contact-inquiry.sql", "sql/site-signup.sql", "sql/app-access.sql"].map(
    file => readFile(new URL(file, import.meta.url), "utf8")
  ));
  await sql.begin(async tx => {
    await tx`select pg_advisory_xact_lock(hashtext('nrmlss:forms:migration'))`;
    const [schema] = await tx`select to_regclass('public."user"') is not null as initialized`;
    if (!schema.initialized) {
      // Never alter an existing app schema. Conflicts roll back the entire bootstrap.
      const baseline = await readFile(new URL("sql/app-baseline.sql", import.meta.url), "utf8");
      await tx.unsafe(baseline).simple();
    }
    for (const script of scripts) await tx.unsafe(script).simple();
    await tx`select id, name, email, organization, topic, message, created_at from contact_inquiry limit 0`;
    await tx`select id, email, kind, product, created_at from site_signup limit 0`;
    await tx`select user_id, email, name, status, requested_at, reviewed_at from app_access limit 0`;
    const [access] = await tx`select has_table_privilege('contact_inquiry', 'INSERT')
      and has_table_privilege('app_access', 'INSERT') and has_table_privilege('app_access', 'UPDATE')
      and has_table_privilege('site_signup', 'INSERT') as writable`;
    if (!access.writable) throw Object.assign(new Error(), { code: "42501" });
  });
}

if (process.env.VERCEL_ENV === "production") {
  if (!process.env.DATABASE_URL) throw new Error("Forms require DATABASE_URL in production.");
  const sql = postgres(process.env.DATABASE_URL, { max: 1, prepare: false, connect_timeout: 10 });
  try {
    await prepareForms(sql);
    console.log("Contact and signup tables ready.");
  } catch (error) {
    console.error("Form database setup failed", formErrorCode(error), "Check DATABASE_URL and database permissions.");
    process.exitCode = 1;
  } finally {
    await sql.end();
  }
}
