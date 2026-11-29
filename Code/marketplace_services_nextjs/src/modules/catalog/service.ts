import { Prisma } from "@prisma/client";
import { z } from "zod";
import { getDb } from "../../lib/db";
import { ApiError } from "../../lib/api";
import type { AuthUser } from "../auth/service";
import { normalize } from "../../lib/catalog.mjs";

export const serviceSchema = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().min(5).max(2000),
  category: z.string().regex(/^[a-z0-9-]{1,80}$/),
  priceCents: z.number().int().positive().max(2147483647),
  durationMinutes: z.number().int().min(1).max(1440),
}).strict();
export const searchSchema = z.object({
  query: z.string().trim().max(120).default(""),
  category: z.string().regex(/^[a-z0-9-]{0,80}$/).default(""),
  page: z.coerce.number().int().min(1).max(1000).default(1),
});
const serviceSelect = {
  id: true, title: true, description: true, priceCents: true, durationMinutes: true,
  category: { select: { slug: true, name: true } },
  provider: { select: { slug: true, profession: true, avatar: true, user: { select: { displayName: true } } } },
} satisfies Prisma.ServiceSelect;
export type CatalogService = Prisma.ServiceGetPayload<{ select: typeof serviceSelect }>;
export async function listCategories() {
  return getDb().category.findMany({ select: { slug: true, name: true }, orderBy: { name: "asc" } });
}
export async function listServices(input: z.infer<typeof searchSchema>): Promise<CatalogService[]> {
  const filters: Prisma.Sql[] = [Prisma.sql`s."active" = true`];
  if (input.category) filters.push(Prisma.sql`c."slug" = ${input.category}`);
  for (const term of normalize(input.query).split(/\s+/).filter(Boolean)) {
    filters.push(Prisma.sql`position(${term} in unaccent(lower(concat_ws(' ', u."displayName", p."profession", c."name", s."title", s."description")))) > 0`);
  }
  const db = getDb();
  const ids = await db.$queryRaw<{ id: string }[]>(Prisma.sql`
    SELECT s."id" FROM "Service" s JOIN "ProviderProfile" p ON p."id"=s."providerId"
    JOIN "User" u ON u."id"=p."userId" JOIN "Category" c ON c."id"=s."categoryId"
    WHERE ${Prisma.join(filters, " AND ")} ORDER BY s."createdAt" DESC, s."id" ASC
    LIMIT 30 OFFSET ${(input.page - 1) * 30}
  `);
  const rows = await db.service.findMany({ where: { id: { in: ids.map(row => row.id) }, active: true }, select: serviceSelect });
  const indexed = new Map(rows.map(row => [row.id, row]));
  return ids.flatMap(({ id }) => { const row = indexed.get(id); return row ? [row] : []; });
}
export async function getProvider(slug: string) {
  return getDb().providerProfile.findUnique({ where: { slug }, select: {
    slug: true, profession: true, bio: true, avatar: true, user: { select: { displayName: true } },
    services: { where: { active: true }, select: { id: true, title: true, description: true, priceCents: true, durationMinutes: true, category: { select: { slug: true, name: true } }, requests: { where: { status: "COMPLETED", review: { isNot: null } }, select: { review: { select: { id: true, rating: true, comment: true } } }, orderBy: { updatedAt: "desc" }, take: 10 } }, orderBy: { createdAt: "desc" } },
  } });
}
export async function createService(user: AuthUser, input: z.infer<typeof serviceSchema>) {
  if (user.role !== "PROVIDER" || !user.provider) throw new ApiError(403, "FORBIDDEN", "Somente prestadores podem publicar serviços.");
  const db = getDb();
  const category = await db.category.findUnique({ where: { slug: input.category }, select: { id: true } });
  if (!category) throw new ApiError(422, "INVALID_CATEGORY", "Categoria não encontrada.");
  return db.service.create({ data: { providerId: user.provider.id, categoryId: category.id, title: input.title, description: input.description, priceCents: input.priceCents, durationMinutes: input.durationMinutes }, select: serviceSelect });
}
