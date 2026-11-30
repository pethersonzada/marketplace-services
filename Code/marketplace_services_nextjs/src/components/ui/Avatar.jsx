import Link from "next/link";
import Icon from "./Icon";
import ProviderCard from "../service-providers/ProviderCard";
import { providers } from "../../lib/catalog.mjs";
export default function Avatar({databaseMode=false,records}){ const entries=databaseMode?records:providers;return <section className="shell market-providers"><div className="section-heading"><h2>Encontre seu próximo prestador</h2><Link href="/service-providers" className="text-link">Ver todos os prestadores <Icon name="arrow" size={16}/></Link></div><p className="market-section-description">{databaseMode?"Explore serviços publicados no catálogo.":"Conheça os perfis fictícios da demonstração."}</p>{entries.length?<div className="profile-card-container">{entries.slice(0,3).map(provider=><ProviderCard key={provider.slug} provider={provider} databaseMode={databaseMode}/>)}</div>:<p className="empty-state">Nenhum serviço publicado.</p>}</section>;}
