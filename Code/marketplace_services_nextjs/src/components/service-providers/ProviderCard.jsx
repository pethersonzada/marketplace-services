import Image from "next/image";
import Link from "next/link";
import { categoryName } from "../../lib/catalog.mjs";
import "../../styles/avatar.css";

export default function ProviderCard({ provider }) {
  return (
    <Link href={`/profile/${provider.slug}`} className="provider-link" aria-label={provider.name + " - " + provider.profession}>
      <article className="profile-card">
        <div className="profile-card-left-side">
          <Image src={provider.avatar} alt="" width={96} height={96} />
          <h3>{provider.name}</h3>
          <p className="profile-card-left-side-func">{provider.profession}</p>
        </div>
        <div className="profile-card-right-side">
          <div className="info-block">
            <p className="profile-card-label">{categoryName(provider.category)}</p>
            <p>Perfil demonstrativo</p>
          </div>
        </div>
      </article>
    </Link>
  );
}
