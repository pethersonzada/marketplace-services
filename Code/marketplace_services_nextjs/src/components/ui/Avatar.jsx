import Link from "next/link";
import Icon from "./Icon";
import ProviderCard from "../service-providers/ProviderCard";
import { providers } from "../../lib/catalog.mjs";
export default function Avatar({databaseMode=false,records}){ const entries=databaseMode?records:providers;return <section className="shell section-space"><div className="section-heading"><div><span className="eyebrow">DESCUBRA PROFISSIONAIS</span><h2>{databaseMode?"Prestadores no catálogo":"Prestadores de exemplo"}</h2><p>{databaseMode?"Explore uma seleção de serviços publicados.":"Perfis fictícios para conhecer a plataforma."}</p></div><Link href="/service-providers" className="text-link">Visualizar mais prestadores <Icon name="arrow" size={16}/></Link></div>{entries.length?<div className="profile-card-container">{entries.slice(0,3).map(provider=><ProviderCard key={provider.slug} provider={provider} databaseMode={databaseMode}/>)}</div>:<p className="empty-state">Nenhum serviço publicado.</p>}</section>;}
