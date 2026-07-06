import { Hammer, LogOut, Moon, ShieldCheck, Sun } from 'lucide-react'

export default function Header({ theme, setTheme, user, onAdmin, onLogout, loginUrl }) {
  return (
    <header>
      <a className="brand" href="#top" aria-label="Ferretería Central, inicio">
        <span><Hammer size={23} /></span> FERRETERÍA <b>CENTRAL</b>
      </a>
      <div className="actions">
        <button className="icon" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label="Cambiar tema">
          {theme === 'dark' ? <Sun /> : <Moon />}
        </button>
        {user ? (
          <>
            <span className="user">{user.name}</span>
            {user.is_admin && <button className="outline" onClick={onAdmin}><ShieldCheck /> Administrar</button>}
            <button className="icon" onClick={onLogout} aria-label="Cerrar sesión"><LogOut /></button>
          </>
        ) : <a className="primary" href={loginUrl}>Ingresar con Google</a>}
      </div>
    </header>
  )
}
