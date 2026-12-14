import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import Icon from './Icon'
import Mascot from './Mascot'
import Toaster, { toast } from './Toaster'
import Tour from './Tour'
import { cx } from './ui'
import useRouteToast from '../hooks/useRouteToast'
import { initials, updateAccount } from '../lib/accounts'
import { currentAccount } from '../lib/session'

const NAV = [
  { to: '/', label: 'Dashboard', icon: 'home', end: true, tour: 'nav-dashboard' },
  { to: '/discover', label: 'Find recipes', icon: 'search', tour: 'nav-discover' },
  { to: '/recipes', label: 'Recipes', icon: 'book', tour: 'nav-recipes' },
  { to: '/chef', label: 'Chef AI', icon: 'chat', tour: 'nav-chef' },
  { to: '/batches', label: 'Batches', icon: 'pot', tour: 'nav-batches' },
]

const TABS = [
  { to: '/', short: 'Home', icon: 'home', end: true },
  { to: '/discover', short: 'Find', icon: 'search', tour: 'nav-discover' },
  { to: '/scan' },
  { to: '/batches', short: 'Batches', icon: 'pot', tour: 'nav-batches' },
  { to: '/recipes', short: 'Recipes', icon: 'book', tour: 'nav-recipes' },
]

const linkClass = ({ isActive }) =>
  cx(
    'flex items-center gap-3 rounded-xl px-3 py-[11px] font-bold transition-colors',
    isActive ? 'bg-white text-pine-900' : 'text-[#d9ecdd] hover:bg-white/10',
  )

export default function Layout() {
  useRouteToast()
  const { pathname } = useLocation()

  const [, refresh] = useState(0)
  const account = currentAccount()
  // The tour starts on the dashboard, then stays open while it visits the other pages.
  const [touring, setTouring] = useState(false)
  const showTour = account && !account.tutorialDoneAt && (pathname === '/' || touring)

  useEffect(() => {
    if (showTour) setTouring(true)
  }, [showTour])

  const finishTour = () => {
    updateAccount(account.id, { tutorialDoneAt: new Date().toISOString() })
    setTouring(false)
    refresh((n) => n + 1)
    toast(`You’re all set${account.name ? `, ${account.name.split(' ')[0]}` : ''}. Happy cooking!`)
  }

  return (
    <div className="grid min-h-dvh grid-cols-1 md:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col gap-5 bg-pine-700 px-3.5 py-5 text-white md:flex">
        <Logo />

        <nav className="flex flex-col gap-1" aria-label="Main">
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} data-tour={item.tour} className={linkClass}>
              <Icon name={item.icon} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <NavLink
          to="/settings"
          data-tour="nav-settings"
          className={({ isActive }) =>
            cx(
              'mt-auto flex min-w-0 items-center gap-2.5 rounded-2xl p-2.5 transition-colors',
              isActive ? 'bg-white text-pine-900' : 'bg-white/10 text-white hover:bg-white/15',
            )
          }
        >
          {({ isActive }) => (
            <>
              <Avatar account={account} />
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block truncate text-sm font-extrabold">{account?.name || 'Your account'}</span>
                <span className={cx('block truncate text-xs', isActive ? 'text-muted' : 'text-[#bfdcc6]')}>{account?.email}</span>
              </span>
              <Icon name="gear" size={18} />
            </>
          )}
        </NavLink>
      </aside>

      <header className={cx('sticky top-0 z-30 flex items-center gap-2 bg-pine-700 px-4 py-2.5 text-white md:hidden', pathname === '/' && 'hidden')}>
        <Logo small />
        <NavLink
          to="/chef"
          data-tour="nav-chef"
          aria-label="Chef AI"
          className={({ isActive }) => cx('ml-auto grid h-10 w-10 place-items-center rounded-full', isActive ? 'bg-white text-pine-900' : 'bg-white/10')}
        >
          <Icon name="chat" />
        </NavLink>
        <NavLink to="/settings" data-tour="nav-settings" aria-label="Settings and account" className="rounded-full">
          <Avatar account={account} />
        </NavLink>
      </header>

      <main className="min-w-0 px-4 pb-28 pt-[18px] md:px-[clamp(20px,3vw,44px)] md:pb-12 md:pt-7">
        <div className="max-w-[1800px]">
          <Outlet />
        </div>
      </main>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 items-end border-t border-line bg-white px-1 pb-[max(8px,env(safe-area-inset-bottom))] pt-1.5 md:hidden"
      >
        {TABS.map((item) =>
          item.to === '/scan' ? (
            <NavLink key={item.to} to="/scan" data-tour="scan" className="flex flex-col items-center gap-1.5 py-1 text-[11px] font-extrabold text-pine-700">
              <span className="-mt-10 grid h-14 w-14 place-items-center rounded-full bg-blush-500 text-white shadow-[0_6px_16px_rgba(201,74,110,0.35)] ring-4 ring-white">
                <Icon name="scan" size={26} />
              </span>
              Scan
            </NavLink>
          ) : (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              data-tour={item.tour}
              className={({ isActive }) =>
                cx('flex flex-col items-center gap-1 rounded-xl py-1 text-[11px] font-bold', isActive ? 'text-pine-700' : 'text-muted')
              }
            >
              {({ isActive }) => (
                <>
                  <span className={cx('grid h-8 w-12 place-items-center rounded-full', isActive && 'bg-mint')}>
                    <Icon name={item.icon} size={20} />
                  </span>
                  {item.short}
                </>
              )}
            </NavLink>
          ),
        )}
      </nav>

      {showTour && <Tour onDone={finishTour} />}
      <Toaster />
    </div>
  )
}

function Logo({ small }) {
  return (
    <div className={cx('flex items-center gap-2.5 px-2 font-extrabold tracking-tight', small ? 'px-0 text-lg' : 'text-[22px]')}>
      <span className={cx('grid flex-none place-items-center rounded-full bg-mint', small ? 'h-9 w-9' : 'h-11 w-11')}>
        <Mascot size={small ? 26 : 32} />
      </span>
      Leanlie
    </div>
  )
}

function Avatar({ account }) {
  return (
    <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-blush-300 text-sm font-extrabold text-pine-900">
      {initials(account)}
    </span>
  )
}
