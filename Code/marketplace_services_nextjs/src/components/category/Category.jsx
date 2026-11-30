import Link from "next/link";
import { categories } from "../../lib/catalog.mjs";
import {CategoryGrid} from "../home/Services";
export default function Category({items=categories}){return <section className="shell page-section"><div className="breadcrumb"><Link href="/home">Início</Link><span>/</span><span>Categorias</span></div><h1>Categorias de Serviço</h1><p className="page-intro">Escolha uma especialidade.</p><CategoryGrid items={items}/></section>;}
