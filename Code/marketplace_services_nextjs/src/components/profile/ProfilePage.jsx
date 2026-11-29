import Image from "next/image";
import Link from "next/link";
import { categoryName } from "../../lib/catalog.mjs";
import { money } from "../../lib/demo.mjs";
import "../../styles/profile.css";
import "../../styles/database.css";
export default function ProfilePage({ provider, databaseMode = false }) {
  return (
    <div className="profile-container">
      <div className="profile-header">
        <div className="profile-header-left">
          {provider.avatar ? <Image src={provider.avatar} alt="" className="profile-photo" width={96} height={96} /> : <span className="provider-placeholder" aria-hidden="true">{provider.name[0]}</span>}
          <div><h1 className="profile-title">{provider.name}</h1><p className="profile-subtitle">{provider.profession}</p></div>
        </div>
        {!databaseMode && <div className="profile-header-buttons"><Link href="/checkout" className="all-buttons">Simular contratação</Link></div>}
      </div>
      <div className="profile-card">
        {databaseMode ? <>
          {provider.bio && <p>{provider.bio}</p>}
          <h2>Serviços publicados</h2>
          {provider.services.length ? <ul className="service-list">{provider.services.map(service => <li key={service.id}><h3>{service.title}</h3><p>{service.description}</p><p>{service.category.name} · {money(service.priceCents)} · {service.durationMinutes} minutos</p><Link href={"/requests/new?serviceId=" + service.id}>Solicitar serviço</Link>{service.requests?.map(request => request.review && <p key={request.review.id}>Avaliação: {request.review.rating}/5 · {request.review.comment}</p>)}</li>)}</ul> : <p>Nenhum serviço publicado.</p>}
          <p>Solicitações e agendamentos não geram cobrança real.</p>
        </> : <>
          <p>Perfil fictício para demonstração. Não representa um profissional cadastrado.</p>
          <div className="profile-field"><span className="profile-label">Categoria</span><p className="profile-value">{categoryName(provider.category)}</p></div>
          <p>Agendamento, contato e avaliações reais ainda não estão disponíveis.</p>
        </>}
        <Link href="/service-providers">Voltar ao catálogo</Link>
      </div>
    </div>
  );
}
