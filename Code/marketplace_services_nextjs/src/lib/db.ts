import { PrismaClient } from "@prisma/client";

// Instanciação tardia: o frontend demonstrativo não precisa de DATABASE_URL.
const shared = globalThis as typeof globalThis & { marketplaceDb?: PrismaClient };
export function createDatabase(): PrismaClient {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL não configurada.");
  return new PrismaClient();
}
export function getDb(): PrismaClient {
  if (!shared.marketplaceDb) shared.marketplaceDb = createDatabase();
  return shared.marketplaceDb;
}
