import Link from "next/link";
import ProviderCard from "../service-providers/ProviderCard";
import { providers } from "../../lib/catalog.mjs";

export default function Avatar() {
  return (
    <section>
      <div className="how-it-works-container"><h2>Prestadores de exemplo</h2></div>
      <div className="profile-card-container">
        {providers.slice(0, 3).map(provider => <ProviderCard key={provider.slug} provider={provider} />)}
      </div>
      <div className="see-more"><Link href="/service-providers">Visualizar mais prestadores</Link></div>
    </section>
  );
}
