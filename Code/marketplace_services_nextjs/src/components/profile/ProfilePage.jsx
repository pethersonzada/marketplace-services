import Image from "next/image";
import Link from "next/link";
import { categoryName } from "../../lib/catalog.mjs";
import "../../styles/profile.css";
export default function ProfilePage({ provider }) {
  return (
    <div className="profile-container">
      <div className="profile-header">
        <div className="profile-header-left">
          <Image src={provider.avatar} alt="" className="profile-photo" width={96} height={96} />
          <div><h1 className="profile-title">{provider.name}</h1><p className="profile-subtitle">{provider.profession}</p></div>
        </div>
        <div className="profile-header-buttons"><Link href="/checkout" className="all-buttons">Simular contratação</Link></div>
      </div>
      <div className="profile-card">
        <p>Perfil fictício para demonstração. Não representa um profissional cadastrado.</p>
        <div className="profile-field"><span className="profile-label">Categoria</span><p className="profile-value">{categoryName(provider.category)}</p></div>
        <p>Agendamento, contato e avaliações reais ainda não estão disponíveis.</p>
        <Link href="/service-providers">Voltar ao catálogo</Link>
      </div>
    </div>
  );
}
