import { PrismaClient } from "../generated/prisma/client";
import path from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

// Get current file and directory paths to ensure consistency
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

// Calculate database path from current file location
const databasePath = path.resolve(__dirname, "../../prisma/dev.db");

console.log("Database path:", databasePath);

export const prisma = globalForPrisma.prisma || new PrismaClient({
  datasources: {
    db: {
      url: `file:${databasePath}`,
    },
  },
  log: ["query", "info", "warn", "error"], // Enable logging for debugging
});

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
