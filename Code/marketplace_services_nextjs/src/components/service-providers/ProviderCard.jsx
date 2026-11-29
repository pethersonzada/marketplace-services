import Image from "next/image";
import Link from "next/link";
import { categoryName } from "../../lib/catalog.mjs";
import "../../styles/avatar.css";

export default function ProviderCard({ provider, databaseMode = false }) {
  return (
    <Link href={`/profile/${provider.slug}`} className="provider-link" aria-label={provider.name + " - " + provider.profession}>
      <article className="profile-card">
        <div className="profile-card-left-side">
          {provider.avatar ? <Image src={provider.avatar} alt="" width={96} height={96} /> : <span className="provider-placeholder" aria-hidden="true">{provider.name[0]}</span>}
          <h3>{provider.name}</h3>
          <p className="profile-card-left-side-func">{provider.profession}</p>
        </div>
        <div className="profile-card-right-side">
          <div className="info-block">
            <p className="profile-card-label">{databaseMode ? provider.categoryNames.join(', ') : categoryName(provider.category)}</p>
            <p>{databaseMode ? 'Prestador cadastrado' : 'Perfil demonstrativo'}</p>
          </div>
        </div>
      </article>
    </Link>
  );
}
