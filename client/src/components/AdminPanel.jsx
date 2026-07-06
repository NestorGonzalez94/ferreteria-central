import { useEffect, useState } from 'react'
import { Plus, X } from 'lucide-react'
import { request } from '../api'

const emptyProduct = (categories) => ({
  name: '', description: '', price: '', stock: 0, image_url: '', featured: false, category_id: categories[0]?.id || '',
})

export default function AdminPanel({ products, categories, close, reload, fail }) {
  const [form, setForm] = useState(() => emptyProduct(categories))
  const [editing, setEditing] = useState(null)
  const [tab, setTab] = useState('products')
  const [categoryForm, setCategoryForm] = useState({ name: '', slug: '', description: '' })

  useEffect(() => {
    if (!form.category_id && categories[0]) setForm((current) => ({ ...current, category_id: categories[0].id }))
  }, [categories, form.category_id])

  const saveProduct = async (event) => {
    event.preventDefault()
    try {
      await request(editing ? `/api/products/${editing}` : '/api/products', {
        method: editing ? 'PUT' : 'POST',
        body: JSON.stringify({ ...form, price: Number(form.price), stock: Number(form.stock) }),
      })
      setForm(emptyProduct(categories)); setEditing(null); await reload()
    } catch (error) { fail(error.message) }
  }

  const editProduct = (product) => {
    setEditing(product.id)
    setForm({ name: product.name, description: product.description || '', price: product.price, stock: product.stock, image_url: product.image_url || '', featured: product.featured, category_id: product.category_id })
  }

  const removeProduct = async (id) => {
    if (!window.confirm('¿Eliminar este producto?')) return
    try { await request(`/api/products/${id}`, { method: 'DELETE' }); await reload() } catch (error) { fail(error.message) }
  }

  const addCategory = async (event) => {
    event.preventDefault()
    try {
      await request('/api/categories', { method: 'POST', body: JSON.stringify(categoryForm) })
      setCategoryForm({ name: '', slug: '', description: '' }); await reload()
    } catch (error) { fail(error.message) }
  }

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="admin-title">
      <div className="panel">
        <div className="panel-head"><div><p className="eyebrow">PANEL DE CONTROL</p><h2 id="admin-title">Administración</h2></div><button className="icon" onClick={close} aria-label="Cerrar"><X /></button></div>
        <div className="tabs"><button className={tab === 'products' ? 'active' : ''} onClick={() => setTab('products')}>Productos</button><button className={tab === 'categories' ? 'active' : ''} onClick={() => setTab('categories')}>Categorías</button></div>
        {tab === 'products' ? (
          <>
            <form className="admin-form" onSubmit={saveProduct}>
              <input required placeholder="Nombre" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <input required type="number" min="1" step=".01" placeholder="Precio" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
              <input required type="number" min="0" placeholder="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
              <select required value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}><option value="">Categoría</option>{categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
              <input className="wide" placeholder="URL de imagen (opcional)" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} />
              <textarea className="wide" placeholder="Descripción" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              <label><input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} /> Destacado</label>
              <button className="primary"><Plus /> {editing ? 'Guardar cambios' : 'Agregar producto'}</button>
            </form>
            <div className="admin-list">{products.map((product) => <div key={product.id}><span><b>{product.name}</b><small>{product.category.name} · Stock {product.stock}</small></span><span><button onClick={() => editProduct(product)}>Editar</button><button className="danger" onClick={() => removeProduct(product.id)}>Eliminar</button></span></div>)}</div>
          </>
        ) : (
          <>
            <form className="admin-form" onSubmit={addCategory}>
              <input required placeholder="Nombre" value={categoryForm.name} onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })} />
              <input required placeholder="slug-sin-espacios" value={categoryForm.slug} onChange={(e) => setCategoryForm({ ...categoryForm, slug: e.target.value })} />
              <input className="wide" placeholder="Descripción" value={categoryForm.description} onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })} />
              <button className="primary"><Plus /> Agregar categoría</button>
            </form>
            <div className="admin-list">{categories.map((item) => <div key={item.id}><b>{item.name}</b><small>{item.slug}</small></div>)}</div>
          </>
        )}
      </div>
    </div>
  )
}
