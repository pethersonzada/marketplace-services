import Link from "next/link";
import ProviderCard from "./ProviderCard";
import SearchForm from "./SearchForm";
import { searchProviders } from "../../lib/catalog.mjs";
import "../../styles/database.css";
export default function AvatarProviders({ query = "", category = "", databaseMode = false, records, categoryItems, page = 1, hasNext = false }) {
  const results = databaseMode ? records : searchProviders({ query, category });
  function pageUrl(number) { return "/service-providers?" + new URLSearchParams({ q: query, category, page: String(number) }); }
  return (
    <section>
      <div className="how-it-works-container"><h1>{databaseMode ? "Catálogo de prestadores" : "Catálogo demonstrativo de prestadores"}</h1></div>
      <SearchForm query={query} category={category} showCategory categoryItems={categoryItems} />
      <p role="status">{results.length} {results.length === 1 ? "prestador encontrado" : "prestadores encontrados"} {databaseMode ? "nesta página." : "no catálogo fictício."}</p>
      {results.length ? <div className="profile-card-container">{results.map(provider => <ProviderCard key={provider.slug} provider={provider} databaseMode={databaseMode} />)}</div> : <p>Nenhum prestador encontrado. <Link href="/service-providers">Limpar filtros</Link></p>}
      {databaseMode && <nav className="catalog-pagination" aria-label="Paginação">{page > 1 && <Link href={pageUrl(page - 1)}>Página anterior</Link>}{hasNext && <Link href={pageUrl(page + 1)}>Próxima página</Link>}</nav>}
    </section>
  );
}
