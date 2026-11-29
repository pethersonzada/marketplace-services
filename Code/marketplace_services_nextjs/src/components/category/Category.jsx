import Link from "next/link";
import { categories } from "../../lib/catalog.mjs";
import {CategoryGrid} from "../home/Services";
export default function Category({items=categories,databaseMode=false}){return <section className="shell page-section"><div className="breadcrumb"><Link href="/home">Início</Link><span>/</span><span>Categorias</span></div><span className="eyebrow">TODAS AS ESPECIALIDADES</span><h1>Categorias de Serviço</h1><p className="page-intro">{databaseMode?"Explore os serviços publicados por categoria.":"Explore os prestadores de exemplo por categoria."}</p><CategoryGrid items={items}/></section>;}
