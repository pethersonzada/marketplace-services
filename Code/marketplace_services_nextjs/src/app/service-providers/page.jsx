import AvatarProviders from "@/components/service-providers/AvatarProviders";
import Title from "@/components/ui/Title";
import Footer from "@/components/ui/Footer";
import { isDatabaseMode } from "@/lib/mode";
import { providersFromServices } from "@/lib/catalog-view";
import { listServices, listCategories, searchSchema } from "@/modules/catalog/service";
export const dynamic = "force-dynamic";
export default async function ServiceProviders({ searchParams }) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.slice(0, 120) : "";
  const category = typeof params.category === "string" ? params.category : "";
  const databaseMode = isDatabaseMode();
  if (!databaseMode) return <div><Title /><main><AvatarProviders query={query} category={category} /></main><Footer /></div>;
  const parsed = searchSchema.safeParse({ query, category, page: typeof params.page === "string" ? params.page : 1 });
  if (!parsed.success) return <div><Title /><main><p>Filtros inválidos. <a href="/service-providers">Limpar filtros</a></p></main><Footer /></div>;
  const [services, categoryItems] = await Promise.all([listServices(parsed.data), listCategories()]);
  return <div><Title /><main><AvatarProviders query={query} category={category} databaseMode records={await providersFromServices(services)} categoryItems={categoryItems} page={parsed.data.page} hasNext={services.length === 30 && parsed.data.page < 1000} /></main><Footer /></div>;
}
