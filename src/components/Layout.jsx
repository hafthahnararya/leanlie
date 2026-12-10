import { NavLink, Outlet } from 'react-router-dom'
import Icon from './Icon'
import Mascot from './Mascot'
import Toaster from './Toaster'
import { cx } from './ui'
import useRouteToast from '../hooks/useRouteToast'

const NAV = [
  { to: '/', label: 'Dashboard', icon: 'home', end: true },
  { to: '/discover', label: 'Find recipes', icon: 'search' },
  { to: '/recipes', label: 'Recipes', icon: 'book' },
  { to: '/chef', label: 'Chef AI', icon: 'chat' },
  { to: '/batches', label: 'Batches', icon: 'pot' },
]

const linkClass = ({ isActive }) =>
  cx(
    'flex items-center gap-3 rounded-xl px-3 py-[11px] font-bold transition-colors',
    isActive ? 'bg-white text-pine-900' : 'text-[#d9ecdd] hover:bg-white/10',
  )

export default function Layout() {
  // Sign in / Sign up hand over their welcome message in route state.
  useRouteToast()

  return (
    <div className="grid min-h-dvh grid-cols-1 md:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="flex flex-wrap items-center gap-x-3 gap-y-2 bg-pine-700 p-3 text-white md:sticky md:top-0 md:h-dvh md:flex-col md:flex-nowrap md:items-stretch md:gap-5 md:px-3.5 md:py-5">
        <div className="flex items-center gap-2.5 px-2 text-[22px] font-extrabold tracking-tight">
          <span className="grid h-11 w-11 flex-none place-items-center rounded-full bg-mint">
            <Mascot size={32} />
          </span>
          Leanlie
        </div>

        <nav className="flex flex-wrap gap-1 md:flex-col" aria-label="Main">
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
              <Icon name={item.icon} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <NavLink to="/settings" className={(state) => cx(linkClass(state), 'md:mt-auto')}>
          <Icon name="gear" />
          Settings
        </NavLink>
      </aside>

      <main className="min-w-0 px-4 pb-8 pt-[18px] md:px-[clamp(20px,3vw,44px)] md:pb-12 md:pt-7">
        <div className="max-w-[1800px]">
          <Outlet />
        </div>
      </main>

      <Toaster />
    </div>
  )
}
