import { CarFront, X } from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  isOwnerNavigationItemActive,
  ownerNavigationGroups,
} from '../../constants/navigation'

interface SidebarProps {
  collapsed: boolean
  mobileOpen: boolean
  onMobileClose: () => void
}

function Sidebar({ collapsed, mobileOpen, onMobileClose }: SidebarProps) {
  const { pathname } = useLocation()

  return (
    <aside
      aria-label="Owner portal navigation"
      className={`fixed inset-y-0 left-0 z-40 flex h-screen w-[260px] flex-col bg-[#0F172A] text-white transition-[width,transform] duration-300 ease-in-out md:translate-x-0 ${
        mobileOpen ? 'translate-x-0' : '-translate-x-full'
      } ${collapsed ? 'md:w-20' : 'md:w-[260px]'}`}
    >
      <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-white/10 px-5 md:justify-start md:gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
            <CarFront aria-hidden="true" size={23} strokeWidth={2.2} />
          </div>
          <div className={`min-w-0 ${collapsed ? 'md:hidden' : ''}`}>
            <p className="truncate text-base font-semibold tracking-tight">ParkEase</p>
            <p className="mt-0.5 text-xs text-slate-400">Owner Portal</p>
          </div>
        </div>
        <button
          aria-label="Close navigation menu"
          className="rounded-lg p-2 text-slate-300 transition hover:bg-white/10 hover:text-white md:hidden"
          onClick={onMobileClose}
          type="button"
        >
          <X aria-hidden="true" size={20} />
        </button>
      </div>

      <nav className="min-h-0 flex-1 space-y-6 overflow-y-auto px-3 py-6">
        {ownerNavigationGroups.map((group) => (
          <section aria-label={group.label} key={group.label}>
            <h2
              className={`mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500 ${
                collapsed ? 'md:hidden' : ''
              }`}
            >
              {group.label}
            </h2>
            <ul className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon
                const active = isOwnerNavigationItemActive(pathname, item.path)

                return (
                  <li key={item.path}>
                    <NavLink
                      aria-current={active ? 'page' : undefined}
                      className={`group relative flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors duration-150 md:justify-start ${
                        collapsed ? 'md:justify-center md:px-0' : ''
                      } ${
                        active
                          ? 'bg-blue-600 text-white shadow-sm shadow-blue-950/20'
                          : 'text-slate-300 hover:bg-white/8 hover:text-white'
                      }`}
                      end
                      onClick={onMobileClose}
                      title={collapsed ? item.label : undefined}
                      to={item.path}
                    >
                      <Icon aria-hidden="true" className="shrink-0" size={19} strokeWidth={1.9} />
                      <span className={`truncate ${collapsed ? 'md:hidden' : ''}`}>{item.label}</span>
                      {collapsed && (
                        <span className="pointer-events-none absolute left-full z-50 ml-3 hidden whitespace-nowrap rounded-md bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 md:block md:group-hover:opacity-100">
                          {item.label}
                        </span>
                      )}
                    </NavLink>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </nav>

      <div className="shrink-0 border-t border-white/10 p-4">
        <div
          className={`flex items-center gap-3 rounded-xl px-2 py-2 ${
            collapsed ? 'md:justify-center md:px-0' : ''
          }`}
          title={collapsed ? 'Chinnu, Parking Owner' : undefined}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-700">
            CH
          </div>
          <div className={`min-w-0 ${collapsed ? 'md:hidden' : ''}`}>
            <p className="truncate text-sm font-medium text-white">Chinnu</p>
            <p className="mt-0.5 truncate text-xs text-slate-400">Parking Owner</p>
          </div>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar