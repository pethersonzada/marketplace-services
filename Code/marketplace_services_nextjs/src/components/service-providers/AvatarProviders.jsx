import Link from "next/link";
import ProviderCard from "./ProviderCard";
import SearchForm from "./SearchForm";
import { searchProviders } from "../../lib/catalog.mjs";
export default function AvatarProviders({ query = "", category = "" }) {
  const results = searchProviders({ query, category });
  return (
    <section>
      <div className="how-it-works-container"><h1>Catálogo demonstrativo de prestadores</h1></div>
      <SearchForm query={query} category={category} showCategory />
      <p role="status">{results.length} {results.length === 1 ? "prestador encontrado" : "prestadores encontrados"} no catálogo fictício.</p>
      {results.length ? <div className="profile-card-container">{results.map(provider => <ProviderCard key={provider.slug} provider={provider} />)}</div> : <p>Nenhum prestador encontrado. <Link href="/service-providers">Limpar filtros</Link></p>}
    </section>
  );
}
