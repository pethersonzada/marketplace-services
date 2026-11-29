import { categories } from "../../lib/catalog.mjs";
import "../../styles/home.css";

export default function SearchForm({ query = "", category = "", showCategory = false, categoryItems = categories }) {
  return (
    <form action="/service-providers" method="get" className="input-area">
      <label htmlFor="catalog-query" className="catalog-label">Buscar prestadores</label>
      <input id="catalog-query" name="q" type="search" className="home-search-input" maxLength={120} defaultValue={query} placeholder="Nome, profissão ou categoria" />
      {showCategory ? (
        <label>Categoria
          <select name="category" defaultValue={category}>
            <option value="">Todas</option>
            {categoryItems.map(item => <option key={item.slug} value={item.slug}>{item.name}</option>)}
          </select>
        </label>
      ) : category ? <input type="hidden" name="category" value={category} /> : null}
      <button type="submit" className="all-buttons">Buscar</button>
    </form>
  );
}
