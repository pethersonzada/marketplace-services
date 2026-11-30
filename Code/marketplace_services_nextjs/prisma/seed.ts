import "dotenv/config";
import { createDatabase } from "../src/lib/db";
import { hashPassword, validPassword } from "../src/lib/password";
import { categories } from "../src/lib/catalog.mjs";

async function seed() {
  if (process.env.ALLOW_DEMO_SEED !== "true") throw new Error("Defina ALLOW_DEMO_SEED=true somente em banco de desenvolvimento.");
  const password = process.env.SEED_DEMO_PASSWORD ?? "";
  if (!validPassword(password)) throw new Error("Defina SEED_DEMO_PASSWORD com pelo menos 12 caracteres.");
  const db = createDatabase();
  try {
    for (const category of categories) await db.category.upsert({
      where: { slug: category.slug },
      create: { slug: category.slug, name: category.name },
      update: { name: category.name },
    });
    await db.user.upsert({
      where: { email: "cliente@example.invalid" },
      update: {},
      create: { email: "cliente@example.invalid", displayName: "Cliente demonstração", role: "CUSTOMER", passwordHash: await hashPassword(password) },
    });
    const examples = [
      { slug: "lia-demo", name: "Lia Costa (demo)", profession: "Técnica de informática", category: "informatica", title: "Diagnóstico de computador", description: "Verificação inicial de falhas e orientação para reparo.", priceCents: 8000, durationMinutes: 60 },
      { slug: "bruno-demo", name: "Bruno Lima (demo)", profession: "Prestador de limpeza", category: "limpeza", title: "Limpeza residencial", description: "Limpeza básica de ambientes residenciais.", priceCents: 15000, durationMinutes: 180 },
      { slug: "ana-demo", name: "Ana Melo (demo)", profession: "Arquiteta", category: "reformas", title: "Consultoria de reforma", description: "Avaliação preliminar de uma reforma residencial.", priceCents: 20000, durationMinutes: 90 },
    ];
    for (const item of examples) {
      const user = await db.user.upsert({ where: { email: item.slug + "@example.invalid" }, update: {}, create: { email: item.slug + "@example.invalid", displayName: item.name, role: "PROVIDER", passwordHash: await hashPassword(password) } });
      const profile = await db.providerProfile.upsert({ where: { userId: user.id }, update: { bio: item.description+" Perfil fictício de demonstração." }, create: { userId: user.id, slug: item.slug, profession: item.profession, bio: item.description+" Perfil fictício de demonstração." } });
      const category = await db.category.findUniqueOrThrow({ where: { slug: item.category } });
      const data = { categoryId: category.id, description: item.description, priceCents: item.priceCents, durationMinutes: item.durationMinutes, active: true };
      await db.service.upsert({ where: { providerId_title: { providerId: profile.id, title: item.title } }, update: data, create: { providerId: profile.id, title: item.title, ...data } });
    }
    console.log("Seed demonstrativo concluído. Nenhum dado pessoal real inserido.");
  } finally { await db.$disconnect(); }
}
seed().catch(error => { console.error(error instanceof Error ? error.message : "Falha no seed."); process.exitCode = 1; });
