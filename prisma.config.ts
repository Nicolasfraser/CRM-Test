import path from "node:path";
import { defineConfig } from "prisma/config";

const schema = path.join("prisma", "schema.prisma");

// When Turso env vars are set, use the JS engine with the libSQL adapter
// so that `prisma db push` targets the remote Turso database.
// Without Turso env vars, Prisma CLI falls back to the local SQLite file.
const hasTurso = process.env.TURSO_DATABASE_URL && process.env.TURSO_AUTH_TOKEN;

export default hasTurso
  ? defineConfig({
      schema,
      engine: "js",
      adapter: async () => {
        const { PrismaLibSql } = await import("@prisma/adapter-libsql");
        return new PrismaLibSql({
          url: process.env.TURSO_DATABASE_URL!,
          authToken: process.env.TURSO_AUTH_TOKEN!,
        });
      },
    })
  : defineConfig({ schema });
