import { useEffect, useRef, useState } from 'react'
import {
  Bell,
  BadgeCheck,
  Building2,
  ChevronRight,
  LogOut,
  Menu,
  MessageSquareWarning,
  Settings,
  UserRound,
} from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

interface AdminNavbarProps {
  onSidebarToggle: () => void
}

type OpenDropdown = 'notifications' | 'profile' | null

const pageTitles: Record<string, string> = {
  '/admin/dashboard': 'Dashboard',
  '/admin/customers': 'Customers',
  '/admin/owners': 'Parking Owners',
  '/admin/verification': 'Owner Verification',
  '/admin/properties': 'Property Approval',
  '/admin/bookings': 'Bookings',
  '/admin/payments': 'Payments',
  '/admin/settlements': 'Settlements',
  '/admin/complaints': 'Complaints',
  '/admin/reports': 'Reports & Analytics',
  '/admin/audit-logs': 'Audit Logs',
  '/admin/settings': 'Settings',
}

const demoNotifications = [
  {
    title: 'New owner verification submitted',
    message: 'A parking owner has submitted documents for review.',
    time: 'Just now',
    icon: BadgeCheck,
  },
  {
    title: 'New property awaiting approval',
    message: 'A property listing is ready for your review.',
    time: '20 minutes ago',
    icon: Building2,
  },
  {
    title: 'New customer complaint received',
    message: 'A customer complaint has been submitted.',
    time: '1 hour ago',
    icon: MessageSquareWarning,
  },
]

function formatBreadcrumbLabel(segment: string): string {
  return segment
    .split('-')
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
    .join(' ')
}

function AdminNavbar({ onSidebarToggle }: AdminNavbarProps) {
  const { pathname } = useLocation()
  const [openDropdown, setOpenDropdown] = useState<OpenDropdown>(null)
  const dropdownAreaRef = useRef<HTMLDivElement>(null)
  const notificationsButtonRef = useRef<HTMLButtonElement>(null)
  const profileButtonRef = useRef<HTMLButtonElement>(null)
  const pathSegments = pathname.split('/').filter(Boolean)
  const breadcrumbs = pathSegments.map((segment, index) => {
    const path = `/${pathSegments.slice(0, index + 1).join('/')}`
    const label = path === '/admin'
      ? 'Admin'
      : pageTitles[path] ?? formatBreadcrumbLabel(segment)

    return { label, path }
  })
  const currentPageTitle = breadcrumbs[breadcrumbs.length - 1]?.label ?? 'Admin'

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !dropdownAreaRef.current?.contains(event.target)) {
        setOpenDropdown(null)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpenDropdown(null)
        if (openDropdown === 'notifications') {
          notificationsButtonRef.current?.focus()
        } else if (openDropdown === 'profile') {
          profileButtonRef.current?.focus()
        }
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [openDropdown])

  function toggleDropdown(dropdown: Exclude<OpenDropdown, null>) {
    setOpenDropdown((currentDropdown) => (
      currentDropdown === dropdown ? null : dropdown
    ))
  }

  return (
    <header className="sticky top-0 z-30 flex h-[72px] min-w-0 items-center justify-between border-b border-[#E2E8F0] bg-white px-4 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <button
          aria-label="Toggle admin navigation sidebar"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          onClick={onSidebarToggle}
          title="Toggle admin navigation sidebar"
          type="button"
        >
          <Menu aria-hidden="true" size={21} />
        </button>

        <div className="min-w-0">
          <nav aria-label="Breadcrumb" className="mb-1 min-w-0">
            <ol className="flex min-w-0 items-center gap-1.5 text-xs text-slate-500">
              {breadcrumbs.map((breadcrumb, index) => {
                const isCurrent = index === breadcrumbs.length - 1
                const to = breadcrumb.path === '/admin' ? '/admin/dashboard' : breadcrumb.path

                return (
                  <li className="flex min-w-0 items-center gap-1.5" key={breadcrumb.path}>
                    {index > 0 && (
                      <ChevronRight aria-hidden="true" className="hidden shrink-0 sm:block" size={13} />
                    )}
                    {isCurrent ? (
                      <span aria-current="page" className="truncate">{breadcrumb.label}</span>
                    ) : (
                      <Link
                        className="hidden shrink-0 transition hover:text-blue-600 sm:inline"
                        to={to}
                      >
                        {breadcrumb.label}
                      </Link>
                    )}
                  </li>
                )
              })}
            </ol>
          </nav>
          <h1 className="truncate text-base font-semibold text-[#0F172A] sm:text-lg">
            {currentPageTitle}
          </h1>
        </div>
      </div>

      <div className="relative ml-3 flex shrink-0 items-center gap-2 sm:gap-3" ref={dropdownAreaRef}>
        <button
          aria-expanded={openDropdown === 'notifications'}
          aria-haspopup="true"
          aria-label="Open notifications"
          className={`relative flex h-10 w-10 items-center justify-center rounded-lg transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
            openDropdown === 'notifications'
              ? 'bg-blue-50 text-blue-700'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
          onClick={() => toggleDropdown('notifications')}
          ref={notificationsButtonRef}
          type="button"
        >
          <Bell aria-hidden="true" size={20} />
          <span aria-hidden="true" className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-blue-600" />
        </button>

        <button
          aria-expanded={openDropdown === 'profile'}
          aria-haspopup="true"
          aria-label="Open administrator profile menu"
          className={`flex max-w-[220px] items-center gap-2 rounded-full p-1 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
            openDropdown === 'profile' ? 'bg-slate-100' : 'hover:bg-slate-100'
          }`}
          onClick={() => toggleDropdown('profile')}
          ref={profileButtonRef}
          type="button"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-700">
            PA
          </span>
          <span className="hidden truncate pr-2 text-sm font-medium text-slate-700 sm:block">
            ParkEase Administrator
          </span>
        </button>

        {openDropdown === 'notifications' && (
          <section
            aria-label="Notifications"
            className="absolute right-0 top-[calc(100%+14px)] z-50 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <h2 className="text-sm font-semibold text-slate-900">Notifications</h2>
              <span className="rounded-full bg-amber-50 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-amber-700">
                Demo data
              </span>
            </div>
            <ul className="divide-y divide-slate-100">
              {demoNotifications.map(({ title, message, time, icon: Icon }) => (
                <li className="flex gap-3 px-4 py-3.5" key={title}>
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <Icon aria-hidden="true" size={16} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-800">{title}</p>
                    <p className="mt-0.5 text-xs leading-5 text-slate-500">{message}</p>
                    <p className="mt-1 text-[11px] text-slate-400">{time}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="border-t border-slate-100 bg-slate-50 px-4 py-2 text-center text-[11px] text-slate-500">
              Sample notifications for preview only
            </p>
          </section>
        )}

        {openDropdown === 'profile' && (
          <section
            aria-label="Administrator profile menu"
            className="absolute right-0 top-[calc(100%+14px)] z-50 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white py-2 shadow-xl shadow-slate-900/10"
          >
            <div className="border-b border-slate-100 px-4 pb-3 pt-1">
              <p className="text-sm font-semibold text-slate-900">ParkEase Administrator</p>
              <p className="mt-0.5 text-xs text-slate-500">Super Administrator</p>
            </div>
            <button
              aria-disabled="true"
              className="flex w-full cursor-not-allowed items-center gap-3 px-4 py-2.5 text-left text-sm text-slate-400 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-blue-600"
              title="Admin profile management is coming soon"
              type="button"
            >
              <UserRound aria-hidden="true" size={17} />
              <span className="flex-1">My Profile</span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                Coming Soon
              </span>
            </button>
            <Link
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 transition hover:bg-slate-50 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-blue-600"
              onClick={() => setOpenDropdown(null)}
              to="/admin/settings"
            >
              <Settings aria-hidden="true" size={17} />
              Settings
            </Link>
            <button
              aria-disabled="true"
              className="flex w-full cursor-not-allowed items-center gap-3 px-4 py-2.5 text-left text-sm text-slate-400 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-blue-600"
              title="Sign out is unavailable until authentication is integrated"
              type="button"
            >
              <LogOut aria-hidden="true" size={17} />
              <span className="flex-1">Sign Out</span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                Coming Soon
              </span>
            </button>
            <p className="px-4 pb-1 pt-2 text-[11px] text-slate-400">
              Demonstration interface only
            </p>
          </section>
        )}
      </div>
    </header>
  )
}

export default AdminNavbar