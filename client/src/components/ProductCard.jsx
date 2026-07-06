import { Hammer } from 'lucide-react'
import { assetUrl } from '../api'

export default function ProductCard({ product }) {
  return (
    <article>
      <div className="product-image">
        {product.image_url
          ? <img src={assetUrl(product.image_url)} alt={product.name} loading="lazy" width="420" height="210" />
          : <Hammer size={64} />}
        {product.featured && <small>DESTACADO</small>}
      </div>
      <div className="product-body">
        <span>{product.category.name}</span>
        <h3>{product.name}</h3>
        <p>{product.description}</p>
        <footer>
          <strong>${Number(product.price).toLocaleString('es-AR')}</strong>
          <small>{product.stock} disponibles</small>
        </footer>
      </div>
    </article>
  )
}
