import Link from "next/link";
import { categories } from "../../lib/catalog.mjs";
import "../../styles/category.css";
export default function Category() {
  return (
    <section className="category-container">
      <h1 className="category-title">Categorias de Serviço</h1>
      <p className="category-subtitle">Explore os prestadores de exemplo por categoria.</p>
      <div className="category-grid">
        {categories.map(item => <Link key={item.slug} className="category-card" href={`/service-providers?category=${item.slug}`}><span className="category-name">{item.name}</span></Link>)}
      </div>
    </section>
  );
}
