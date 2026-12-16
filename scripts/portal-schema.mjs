import { PrismaClient } from "@prisma/client";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

// Explicit opt-in on the production deployment. No data reset or sample records.
if (process.env.APPLY_PORTAL_SCHEMA === "1" && process.env.VERCEL_ENV === "production") {
  const db = new PrismaClient({log: []});
  try {
    const [state] = await db.$queryRaw`
      SELECT to_regclass('"ParentProfile"') IS NOT NULL AS parent,
             to_regclass('"Match"') IS NOT NULL AS matches,
             to_regclass('"ParentSession"') IS NOT NULL AS sessions,
             (SELECT count(*)::int FROM information_schema.tables WHERE table_schema=current_schema()) AS tables,
             (SELECT count(*)::int FROM information_schema.columns WHERE table_schema=current_schema()
              AND table_name='Match' AND column_name IN ('demoAt','parentQuote','confirmedAt','sharePhoto')) AS fields`;
    console.log("Portal schema check", state);
    if (!state.tables) {
      // A completely empty database may be initialized with create statements only.
      const sql = execFileSync(process.execPath, ["node_modules/prisma/build/index.js", "migrate","diff",
        "--from-empty","--to-schema-datamodel","prisma/schema.prisma","--script"], {encoding:"utf8"});
      const statements = sql.replace(/^--.*$/gm,"").split(";").map(s=>s.trim()).filter(Boolean);
      if (!statements.length || statements.some(s=>!/^CREATE |^ALTER TABLE [^ ]+ ADD CONSTRAINT /.test(s))) throw Error("Unexpected initial schema");
      await db.$transaction(statements.map(s=>db.$executeRawUnsafe(s)));
    } else if (state.parent && state.matches && !state.sessions && !state.fields) {
      const sql = readFileSync("prisma/updates/parent-portal.sql","utf8");
      const statements = sql.replace(/^--.*$/gm,"").split(";").map(s=>s.trim()).filter(s=>s && !["BEGIN","COMMIT"].includes(s));
      await db.$transaction(statements.map(s=>db.$executeRawUnsafe(s)));
    }
    await db.$queryRaw`SELECT 'PARENT_LOGIN'::"OtpPurpose", "tokenHash", "demoAt", "parentQuote", "sharePhoto", "confirmedAt" FROM "ParentSession", "Match" LIMIT 0`;
    await db.otpVerification.count();
    console.log("Portal and OTP tables ready");
  } catch (error) {
    console.error("Portal schema verification failed", error.code || error.name, error.meta?.code || "");
    process.exitCode = 1;
  } finally { await db.$disconnect(); }
}
