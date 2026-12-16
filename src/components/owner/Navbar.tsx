import { useEffect, useRef, useState } from 'react'
import { Bell, ChevronRight, Menu, Settings, UserRound } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { getOwnerPageMetadata } from '../../constants/navigation'

interface NavbarProps {
  onSidebarToggle: () => void
}

const demoNotifications = [
  {
    title: 'New booking received',
    message: 'A new parking reservation is ready to review.',
    time: 'Just now',
    icon: Bell,
  },
  {
    title: 'Property review update',
    message: 'Your property verification status has been updated.',
    time: '2 hours ago',
    icon: UserRound,
  },
]

function Navbar({ onSidebarToggle }: NavbarProps) {
  const { pathname } = useLocation()
  const [openMenu, setOpenMenu] = useState<'notifications' | 'profile' | null>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const page = getOwnerPageMetadata(pathname)

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (event.target instanceof Node && !dropdownRef.current?.contains(event.target)) {
        setOpenMenu(null)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpenMenu(null)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  function toggleMenu(menu: 'notifications' | 'profile') {
    setOpenMenu((currentMenu) => (currentMenu === menu ? null : menu))
  }

  return (
    <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-[#E2E8F0] bg-white px-4 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <button
          aria-label="Toggle navigation sidebar"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          onClick={onSidebarToggle}
          title="Toggle navigation sidebar"
          type="button"
        >
          <Menu aria-hidden="true" size={21} />
        </button>

        <div className="min-w-0">
          <div className="mb-1 flex items-center gap-1.5 text-xs text-slate-500">
            <Link className="hidden transition hover:text-blue-600 sm:inline" to="/owner/dashboard">
              Owner Portal
            </Link>
            <ChevronRight aria-hidden="true" className="hidden sm:block" size={13} />
            <span className="truncate">{page.section}</span>
          </div>
          <h1 className="truncate text-base font-semibold text-[#0F172A] sm:text-lg">{page.title}</h1>
        </div>
      </div>

      <div className="relative ml-3 flex shrink-0 items-center gap-2 sm:gap-3" ref={dropdownRef}>
        <button
          aria-expanded={openMenu === 'notifications'}
          aria-haspopup="true"
          aria-label="Open notifications"
          className={`relative flex h-10 w-10 items-center justify-center rounded-lg transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
            openMenu === 'notifications'
              ? 'bg-blue-50 text-blue-700'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
          onClick={() => toggleMenu('notifications')}
          type="button"
        >
          <Bell aria-hidden="true" size={20} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-blue-600" />
        </button>

        <button
          aria-expanded={openMenu === 'profile'}
          aria-haspopup="true"
          aria-label="Open profile menu"
          className={`flex items-center gap-2 rounded-full p-1 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
            openMenu === 'profile' ? 'bg-slate-100' : 'hover:bg-slate-100'
          }`}
          onClick={() => toggleMenu('profile')}
          type="button"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-700">
            CH
          </span>
          <span className="hidden max-w-24 truncate text-sm font-medium text-slate-700 sm:block">
            Chinnu
          </span>
        </button>

        {openMenu === 'notifications' && (
          <div
            aria-label="Notifications"
            className="absolute right-0 top-[calc(100%+14px)] z-50 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10"
            role="region"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <h2 className="text-sm font-semibold text-slate-900">Notifications</h2>
              <span className="rounded-full bg-amber-50 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-amber-700">
                Demo data
              </span>
            </div>
            <ul className="divide-y divide-slate-100">
              {demoNotifications.map((notification) => {
                const Icon = notification.icon

                return (
                  <li className="flex gap-3 px-4 py-3.5" key={notification.title}>
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                      <Icon aria-hidden="true" size={16} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-800">{notification.title}</p>
                      <p className="mt-0.5 text-xs leading-5 text-slate-500">{notification.message}</p>
                      <p className="mt-1 text-[11px] text-slate-400">{notification.time}</p>
                    </div>
                  </li>
                )
              })}
            </ul>
            <p className="border-t border-slate-100 bg-slate-50 px-4 py-2 text-center text-[11px] text-slate-500">
              Sample notifications for preview only
            </p>
          </div>
        )}

        {openMenu === 'profile' && (
          <div
            aria-label="Profile menu"
            className="absolute right-0 top-[calc(100%+14px)] z-50 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white py-2 shadow-xl shadow-slate-900/10"
            role="menu"
          >
            <div className="border-b border-slate-100 px-4 pb-3 pt-1">
              <p className="text-sm font-semibold text-slate-900">Chinnu</p>
              <p className="mt-0.5 text-xs text-slate-500">Parking Owner</p>
            </div>
            <Link
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 transition hover:bg-slate-50 hover:text-blue-700"
              onClick={() => setOpenMenu(null)}
              role="menuitem"
              to="/owner/profile"
            >
              <UserRound aria-hidden="true" size={17} />
              My Profile
            </Link>
            <Link
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 transition hover:bg-slate-50 hover:text-blue-700"
              onClick={() => setOpenMenu(null)}
              role="menuitem"
              to="/owner/settings"
            >
              <Settings aria-hidden="true" size={17} />
              Settings
            </Link>
          </div>
        )}
      </div>
    </header>
  )
}

export default Navbar