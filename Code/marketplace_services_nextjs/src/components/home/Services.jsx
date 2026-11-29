import Link from "next/link";
import { categories } from "../../lib/catalog.mjs";
import Icon from "../ui/Icon";
const icons={informatica:"laptop",reformas:"home",limpeza:"clean",festas:"star",saude:"heart",automotivo:"wrench",quimica:"grid",juridico:"shield",animais:"heart",design:"star",aulas:"book",culinaria:"briefcase"};
export function CategoryGrid({items=categories}){return <div className="category-grid">{items.map(item=><Link key={item.slug} href={"/service-providers?category="+item.slug} className="category-card"><span className="category-icon"><Icon name={icons[item.slug]||"grid"} size={25}/></span><span className="category-name">{item.name}</span><Icon name="arrow" size={15} className="category-arrow"/></Link>)}</div>;}
export default function Services({items=categories}){return <section className="shell section-space"><div className="section-heading"><div><span className="eyebrow">EXPLORE POR ÁREA</span><h2>O que você precisa hoje?</h2></div><Link href="/category" className="text-link">Todas as categorias <Icon name="arrow" size={16}/></Link></div><CategoryGrid items={items}/></section>;}
