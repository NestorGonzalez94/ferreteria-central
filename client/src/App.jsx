import { useEffect, useMemo, useState } from 'react'
import Header from './components/Header'
import Hero from './components/Hero'
import Catalog from './components/Catalog'
import Benefits from './components/Benefits'
import AdminPanel from './components/AdminPanel'
import Feedback from './components/Feedback'
import { API_URL, request } from './api'

export default function App() {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark')
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [user, setUser] = useState(null)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [adminOpen, setAdminOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const [catalog, categoryList, session] = await Promise.all([
        request('/api/products'),
        request('/api/categories'),
        request('/auth/me'),
      ])
      setProducts(catalog)
      setCategories(categoryList)
      setUser(session.user)
    } catch (loadError) {
      setError(loadError.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('theme', theme)
  }, [theme])

  const shownProducts = useMemo(() => products.filter((product) => (
    (!category || product.category.slug === category)
    && product.name.toLowerCase().includes(search.toLowerCase())
  )), [products, category, search])

  const devLogin = async (admin) => {
    try {
      const session = await request('/auth/dev-login', {
        method: 'POST',
        body: JSON.stringify({ admin }),
      })
      setUser(session.user)
    } catch (loginError) {
      setError(loginError.message)
    }
  }

  const logout = async () => {
    await request('/auth/logout', { method: 'POST' })
    setUser(null)
  }

  return (
    <>
      <Header
        theme={theme}
        setTheme={setTheme}
        user={user}
        onAdmin={() => setAdminOpen(true)}
        onLogout={logout}
        loginUrl={`${API_URL}/auth/google`}
      />
      <main>
        <Hero />
        <Catalog
          products={shownProducts}
          categories={categories}
          category={category}
          setCategory={setCategory}
          search={search}
          setSearch={setSearch}
          loading={loading}
        />
        <Benefits />
      </main>
      <footer className="site-footer">© 2026 Ferretería Central · Hecho por Nestor Gonzalez Gallagher.</footer>
      {import.meta.env.DEV && !user && <Feedback.DevLogin onLogin={devLogin} />}
      {error && <Feedback.Toast message={error} onClose={() => setError('')} />}
      {adminOpen && (
        <AdminPanel
          products={products}
          categories={categories}
          close={() => setAdminOpen(false)}
          reload={load}
          fail={setError}
        />
      )}
    </>
  )
}
