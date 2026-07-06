import { Search } from 'lucide-react'
import ProductCard from './ProductCard'

export default function Catalog({ products, categories, category, setCategory, search, setSearch, loading }) {
  return (
    <section id="catalogo" className="catalog">
      <div className="section-title">
        <div><p className="eyebrow">NUESTRO CATÁLOGO</p><h2>Equipate para tu próximo proyecto</h2></div>
        <label className="search">
          <Search /><span className="sr-only">Buscar productos</span>
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar productos..." />
        </label>
      </div>
      <div className="chips" aria-label="Filtrar por categoría">
        <button className={!category ? 'active' : ''} onClick={() => setCategory('')}>Todos</button>
        {categories.map((item) => (
          <button key={item.id} className={category === item.slug ? 'active' : ''} onClick={() => setCategory(item.slug)}>{item.name}</button>
        ))}
      </div>
      {loading
        ? <p className="empty">Cargando catálogo…</p>
        : <div className="grid">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div>}
      {!loading && !products.length && <p className="empty">No encontramos productos con esos filtros.</p>}
    </section>
  )
}
