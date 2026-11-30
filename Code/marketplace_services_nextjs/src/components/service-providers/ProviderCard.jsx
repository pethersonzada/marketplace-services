import Link from "next/link";
import {money} from "../../lib/demo.mjs";
export default function ProviderCard({provider,databaseMode=false}){
 const initials=provider.name.trim().split(/\s+/).slice(0,2).map(n=>n[0]).join("").toUpperCase();
 const price=databaseMode?(provider.minPrice===provider.maxPrice?money(provider.minPrice):money(provider.minPrice)+" – "+money(provider.maxPrice)):money(provider.priceCents);
 return <Link href={"/profile/"+provider.slug} className="provider-link" aria-label={provider.name+" - "+provider.profession}><article className="provider-card market-listing"><span className="provider-avatar" aria-hidden="true">{initials}</span><div className="listing-person"><h3>{provider.name}</h3><p className="listing-service">{provider.serviceTitle||provider.profession}</p><strong className="listing-price">{price}</strong></div></article></Link>;
}
