import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Logo from './Logo'

const nav = [
  { to: '/', label: 'Tableau de bord', icon: '◧', end: true },
  { to: '/rapports', label: 'Rapports', icon: '▤' },
  { to: '/rapports/nouveau', label: 'Nouveau rapport', icon: '＋' },
  { to: '/equipements', label: 'Équipements', icon: '⬡' },
]
const adminNav = [
  { to: '/admin', label: 'Administration', icon: '⚙' },
]

export default function Layout({ children }) {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  const linkCls = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive ? 'brand-gradient text-white shadow-sm' : 'text-ink/70 hover:bg-line/60 hover:text-ink'
    }`

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-line bg-white p-4 md:flex">
        <div className="mb-8 px-1">
          <Logo height={40} />
          <div className="mt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-teal">
            Maintenance des automates
          </div>
        </div>

        <nav className="flex-1 space-y-1">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={linkCls}>
              <span className="w-5 text-center text-base">{n.icon}</span>
              {n.label}
            </NavLink>
          ))}
          {isAdmin &&
            adminNav.map((n) => (
              <NavLink key={n.to} to={n.to} className={linkCls}>
                <span className="w-5 text-center text-base">{n.icon}</span>
                {n.label}
              </NavLink>
            ))}
        </nav>

        <div className="mt-4 border-t border-line pt-4">
          <div className="px-2 text-sm font-semibold text-ink">{user?.nom_complet}</div>
          <div className="px-2 text-xs capitalize text-steel">{user?.role}</div>
          <button
            onClick={handleLogout}
            className="mt-3 w-full rounded-lg bg-paper px-3 py-2 text-left text-sm text-steel hover:bg-line/60 hover:text-ink"
          >
            ↩ Déconnexion
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-line bg-white px-4 py-3 md:hidden">
          <Logo height={30} />
          <button onClick={handleLogout} className="text-sm text-steel">↩</button>
        </header>
        <main className="flex-1 overflow-x-hidden">{children}</main>
      </div>
    </div>
  )
}
