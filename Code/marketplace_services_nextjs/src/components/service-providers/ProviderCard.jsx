import Image from "next/image";
import Link from "next/link";
import Icon from "../ui/Icon";
import {categoryName} from "../../lib/catalog.mjs";
import {money} from "../../lib/demo.mjs";
export default function ProviderCard({provider,databaseMode=false}){
 const initials=provider.name.split(" ").slice(0,2).map(n=>n[0]).join("").toUpperCase();
 const categories=databaseMode?provider.categoryNames:[categoryName(provider.category)];
 return <Link href={"/profile/"+provider.slug} className="provider-link" aria-label={provider.name+" - "+provider.profession}><article className="provider-card market-listing"><div className="listing-top"><span className="provider-avatar" data-category={provider.category||"database"}>{provider.avatar?<Image src={provider.avatar} alt="" width={64} height={64}/>:<span aria-hidden="true">{initials}</span>}</span><div className="listing-person"><h3>{provider.name}</h3><p className="provider-profession">{provider.profession}</p></div><span className="status-badge neutral">{databaseMode?"Sob consulta":"Demo"}</span></div><div className="tag-row">{categories.map(name=><span className="tag" key={name}>{name}</span>)}</div><h4 className="listing-service">{provider.serviceTitle||provider.profession}</h4><p className="provider-description">{databaseMode?(provider.bio||provider.description):provider.description}</p><div className="provider-bottom"><div><span className="muted-label">{databaseMode?"Preço base dos serviços listados":"Preço fictício"}</span><strong>{databaseMode?(provider.minPrice===provider.maxPrice?money(provider.minPrice):money(provider.minPrice)+" – "+money(provider.maxPrice)):money(provider.priceCents)}</strong></div><span className="listing-open">Ver perfil <Icon name="arrow" size={16}/></span></div></article></Link>;
}
