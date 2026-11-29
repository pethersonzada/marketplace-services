import type { CatalogService } from "../modules/catalog/service";
export function providersFromServices(services: CatalogService[]) {
  const result = new Map<string, { slug: string; name: string; profession: string; avatar: string | null; categoryNames: string[] }>();
  for (const service of services) {
    const item = service.provider;
    const existing = result.get(item.slug);
    if (existing) {
      if (!existing.categoryNames.includes(service.category.name)) existing.categoryNames.push(service.category.name);
    } else result.set(item.slug, { slug: item.slug, name: item.user.displayName, profession: item.profession, avatar: item.avatar, categoryNames: [service.category.name] });
  }
  return Array.from(result.values());
}
