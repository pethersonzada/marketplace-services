import Link from "next/link";
import ProviderCard from "../service-providers/ProviderCard";
import { providers } from "../../lib/catalog.mjs";
export default function Avatar({ databaseMode = false, records }) {
  const entries = databaseMode ? records : providers;
  return <section>
    <div className="how-it-works-container"><h2>{databaseMode ? "Prestadores no catálogo" : "Prestadores de exemplo"}</h2></div>
    {entries.length ? <div className="profile-card-container">{entries.slice(0, 3).map(provider => <ProviderCard key={provider.slug} provider={provider} databaseMode={databaseMode} />)}</div> : <p>Nenhum serviço publicado.</p>}
    <div className="see-more"><Link href="/service-providers">Visualizar mais prestadores</Link></div>
  </section>;
}
