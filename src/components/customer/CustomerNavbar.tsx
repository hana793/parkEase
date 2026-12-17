import { useEffect, useRef, useState } from 'react'
import {
  Bell,
  CalendarDays,
  CarFront,
  House,
  LogOut,
  Menu,
  Search,
  Settings,
  UserRound,
  X,
} from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

const navigationItems = [
  { label: 'Home', to: '/customer', icon: House },
  { label: 'Find Parking', to: '/customer/find-parking', icon: Search },
  { label: 'My Bookings', to: '/customer/my-bookings', icon: CalendarDays },
  { label: 'My Vehicles', to: '/customer/my-vehicles', icon: CarFront },
]

type OpenDropdown = 'notifications' | 'profile' | null

interface CustomerNavbarProps {
  unreadNotificationCount: number
}

function CustomerNavbar({ unreadNotificationCount }: CustomerNavbarProps) {
  const { pathname } = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [openDropdown, setOpenDropdown] = useState<OpenDropdown>(null)
  const headerRef = useRef<HTMLElement>(null)
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null)
  const notificationButtonRef = useRef<HTMLButtonElement>(null)
  const profileButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) {
        setOpenDropdown(null)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') {
        return
      }

      if (mobileMenuOpen) {
        setMobileMenuOpen(false)
        mobileMenuButtonRef.current?.focus()
      }

      if (openDropdown === 'notifications') {
        setOpenDropdown(null)
        notificationButtonRef.current?.focus()
      } else if (openDropdown === 'profile') {
        setOpenDropdown(null)
        profileButtonRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [mobileMenuOpen, openDropdown])

  useEffect(() => {
    if (!mobileMenuOpen) {
      return
    }

    const desktopBreakpoint = window.matchMedia('(min-width: 1024px)')
    const closeMenuOnDesktop = () => {
      if (desktopBreakpoint.matches) {
        setMobileMenuOpen(false)
      }
    }

    desktopBreakpoint.addEventListener('change', closeMenuOnDesktop)
    return () => desktopBreakpoint.removeEventListener('change', closeMenuOnDesktop)
  }, [mobileMenuOpen])

  function closeNavigation() {
    setMobileMenuOpen(false)
    setOpenDropdown(null)
  }

  function toggleDropdown(dropdown: Exclude<OpenDropdown, null>) {
    setOpenDropdown((currentDropdown) => (
      currentDropdown === dropdown ? null : dropdown
    ))
  }

  function renderNavigationLinks(mobile = false) {
    return navigationItems.map(({ label, to, icon: Icon }) => {
      const isActive = pathname === to

      return (
        <Link
          aria-current={isActive ? 'page' : undefined}
          className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
            isActive
              ? 'bg-blue-50 text-blue-700'
              : 'text-slate-600 hover:bg-slate-50 hover:text-[#0F172A]'
          } ${mobile ? 'w-full' : ''}`}
          key={to}
          onClick={closeNavigation}
          to={to}
        >
          <Icon aria-hidden="true" size={18} />
          {label}
        </Link>
      )
    })
  }

  return (
    <header
      className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white"
      ref={headerRef}
    >
      <nav
        aria-label="Customer navigation"
        className="mx-auto flex min-h-[72px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8"
      >
        <Link
          aria-label="ParkEase customer home"
          className="inline-flex min-w-0 shrink-0 items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
          onClick={closeNavigation}
          to="/customer"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
            <CarFront aria-hidden="true" size={24} strokeWidth={2.2} />
          </span>
          <span className="min-w-0">
            <span className="block text-base font-bold leading-5 tracking-tight text-[#0F172A] sm:text-lg">
              ParkEase
            </span>
            <span className="hidden text-[11px] leading-4 text-slate-500 sm:block">
              Find. Reserve. Park.
            </span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {renderNavigationLinks()}
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <div className="relative">
            <button
              aria-controls="customer-notifications"
              aria-expanded={openDropdown === 'notifications'}
              aria-label={`Notifications${unreadNotificationCount > 0
                ? `, ${unreadNotificationCount} unread`
                : ''}`}
              className={`flex h-10 w-10 items-center justify-center rounded-lg transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                openDropdown === 'notifications'
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-[#0F172A]'
              }`}
              onClick={() => toggleDropdown('notifications')}
              ref={notificationButtonRef}
              type="button"
            >
              <span className="relative">
                <Bell aria-hidden="true" size={20} />
                {unreadNotificationCount > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute -right-3 -top-2 flex min-h-4 min-w-4 items-center justify-center rounded-full bg-[#2563EB] px-1 text-[10px] font-bold leading-none text-white"
                  >
                    {unreadNotificationCount > 99 ? '99+' : unreadNotificationCount}
                  </span>
                )}
              </span>
            </button>
            <section
              aria-labelledby="customer-notifications-title"
              className="absolute right-0 top-[calc(100%+12px)] z-50 w-[min(340px,calc(100vw-2rem))] rounded-2xl border border-slate-200 bg-white p-4 shadow-xl shadow-slate-900/10"
              hidden={openDropdown !== 'notifications'}
              id="customer-notifications"
            >
              <h2
                className="text-sm font-semibold text-[#0F172A]"
                id="customer-notifications-title"
              >
                Notifications
              </h2>
              <p className="mt-3 rounded-xl bg-slate-50 px-3 py-4 text-sm text-slate-500">
                {unreadNotificationCount > 0
                  ? `You have ${unreadNotificationCount} unread demo ${
                    unreadNotificationCount === 1 ? 'notification' : 'notifications'
                  }.`
                  : 'You are all caught up. There are no unread demo notifications.'}
              </p>
              <Link
                className="mt-3 flex min-h-10 items-center justify-center rounded-lg bg-blue-600 px-3 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                onClick={closeNavigation}
                to="/customer/notifications"
              >
                View all notifications
              </Link>
            </section>
          </div>

          <div className="relative">
            <button
              aria-controls="customer-profile-menu"
              aria-expanded={openDropdown === 'profile'}
              aria-label="Customer profile options"
              className={`flex h-10 w-10 items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 lg:w-auto lg:gap-2 lg:px-2 ${
                openDropdown === 'profile'
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-[#0F172A]'
              }`}
              onClick={() => toggleDropdown('profile')}
              ref={profileButtonRef}
              type="button"
            >
              <UserRound aria-hidden="true" size={20} />
              <span className="hidden max-w-28 truncate text-sm font-medium lg:block">
                My account
              </span>
            </button>
            <div
              aria-label="Customer profile options"
              className="absolute right-0 top-[calc(100%+12px)] z-50 w-56 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-900/10"
              hidden={openDropdown !== 'profile'}
              id="customer-profile-menu"
              role="group"
            >
              <p className="px-3 py-2 text-xs font-medium uppercase tracking-wide text-slate-400">
                Your account
              </p>
              <Link
                className="flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm text-slate-700 transition hover:bg-slate-50 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600"
                onClick={closeNavigation}
                to="/customer/profile"
              >
                <UserRound aria-hidden="true" size={17} />
                Profile
              </Link>
              <Link
                className="flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm text-slate-700 transition hover:bg-slate-50 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600"
                onClick={closeNavigation}
                to="/customer/settings"
              >
                <Settings aria-hidden="true" size={17} />
                Settings
              </Link>
              <div className="my-1 border-t border-slate-100" />
              <button
                className="flex min-h-10 w-full cursor-not-allowed items-center gap-3 rounded-lg px-3 text-left text-sm text-slate-400"
                disabled
                type="button"
              >
                <LogOut aria-hidden="true" size={17} />
                Log out <span className="text-xs">(coming soon)</span>
              </button>
            </div>
          </div>

          <button
            aria-controls="customer-mobile-navigation"
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100 hover:text-[#0F172A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 lg:hidden"
            onClick={() => {
              setMobileMenuOpen((isOpen) => !isOpen)
              setOpenDropdown(null)
            }}
            ref={mobileMenuButtonRef}
            type="button"
          >
            {mobileMenuOpen
              ? <X aria-hidden="true" size={21} />
              : <Menu aria-hidden="true" size={21} />}
          </button>
        </div>
      </nav>

      <nav
        aria-label="Mobile customer navigation"
        className="max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-slate-100 bg-white px-4 py-3 shadow-lg lg:hidden sm:px-6"
        hidden={!mobileMenuOpen}
        id="customer-mobile-navigation"
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-1">
          {renderNavigationLinks(true)}
        </div>
      </nav>
    </header>
  )
}

export default CustomerNavbar
