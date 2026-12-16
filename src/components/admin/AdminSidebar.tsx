import {
  BadgeCheck,
  Banknote,
  BarChart3,
  Building2,
  CalendarCheck2,
  CarFront,
  CircleDollarSign,
  ClipboardList,
  LayoutDashboard,
  MessageSquareWarning,
  Settings,
  Users,
  UserRoundCog,
  X,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'

interface AdminSidebarProps {
  collapsed: boolean
  mobileOpen: boolean
  onMobileClose: () => void
}

const navigationItems = [
  { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Customers', path: '/admin/customers', icon: Users },
  { label: 'Parking Owners', path: '/admin/owners', icon: UserRoundCog },
  { label: 'Owner Verification', path: '/admin/verification', icon: BadgeCheck },
  { label: 'Property Approval', path: '/admin/properties', icon: Building2 },
  { label: 'Bookings', path: '/admin/bookings', icon: CalendarCheck2 },
  { label: 'Payments', path: '/admin/payments', icon: CircleDollarSign },
  { label: 'Settlements', path: '/admin/settlements', icon: Banknote },
  { label: 'Complaints', path: '/admin/complaints', icon: MessageSquareWarning },
  { label: 'Reports & Analytics', path: '/admin/reports', icon: BarChart3 },
  { label: 'Audit Logs', path: '/admin/audit-logs', icon: ClipboardList },
  { label: 'Settings', path: '/admin/settings', icon: Settings },
]

function AdminSidebar({ collapsed, mobileOpen, onMobileClose }: AdminSidebarProps) {
  return (
    <aside
      aria-label="Admin portal navigation"
      className={`fixed inset-y-0 left-0 z-40 flex h-screen w-[260px] max-w-[85vw] flex-col overflow-x-hidden bg-[#0F172A] text-white transition-transform duration-200 ease-in-out md:max-w-none md:translate-x-0 md:transition-[width,transform] ${
        mobileOpen ? 'translate-x-0' : '-translate-x-full'
      } ${collapsed ? 'md:w-20' : 'md:w-[260px]'}`}
    >
      <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-white/10 px-5 md:justify-start md:gap-3">
        <div
          className="flex min-w-0 items-center gap-3"
          title={collapsed ? 'ParkEase Admin Portal' : undefined}
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
            <CarFront aria-hidden="true" size={23} strokeWidth={2.2} />
          </span>
          <div className={`min-w-0 ${collapsed ? 'md:hidden' : ''}`}>
            <p className="truncate text-base font-semibold tracking-tight">ParkEase</p>
            <p className="mt-0.5 text-xs text-slate-400">Admin Portal</p>
          </div>
        </div>
        <button
          aria-label="Close admin navigation"
          className="rounded-lg p-2 text-slate-300 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 md:hidden"
          onClick={onMobileClose}
          type="button"
        >
          <X aria-hidden="true" size={20} />
        </button>
      </div>

      <nav className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-3 py-5">
        <ul className="space-y-1">
          {navigationItems.map(({ label, path, icon: Icon }) => (
            <li key={path}>
              <NavLink
                aria-label={label}
                className={({ isActive }) =>
                  `group relative flex min-h-11 min-w-0 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors duration-150 md:justify-start ${
                    collapsed ? 'md:justify-center md:px-0' : ''
                  } ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-950/20'
                      : 'text-slate-300 hover:bg-white/8 hover:text-white'
                  }`
                }
                end
                onClick={onMobileClose}
                title={collapsed ? label : undefined}
                to={path}
              >
                <Icon aria-hidden="true" className="shrink-0" size={19} strokeWidth={1.9} />
                <span className={`min-w-0 truncate ${collapsed ? 'md:hidden' : ''}`}>{label}</span>
                {collapsed && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-full z-50 ml-3 hidden whitespace-nowrap rounded-md bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 md:block"
                  >
                    {label}
                  </span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  )
}

export default AdminSidebar