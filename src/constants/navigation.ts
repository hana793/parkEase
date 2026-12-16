import type { LucideIcon } from 'lucide-react'
import {
  BadgeCheck,
  Building2,
  CalendarCheck2,
  Clock3,
  LayoutDashboard,
  Plus,
  Settings,
  UserRound,
  Wallet,
} from 'lucide-react'

export interface OwnerNavigationItem {
  label: string
  path: string
  icon: LucideIcon
}

export interface OwnerNavigationGroup {
  label: string
  items: OwnerNavigationItem[]
}

export interface OwnerPageMetadata {
  title: string
  section: string
}

export const ownerNavigationGroups: OwnerNavigationGroup[] = [
  {
    label: 'Overview',
    items: [{ label: 'Dashboard', path: '/owner/dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Parking Management',
    items: [
      { label: 'My Properties', path: '/owner/properties', icon: Building2 },
      { label: 'Add Parking', path: '/owner/properties/add', icon: Plus },
      { label: 'Availability', path: '/owner/availability', icon: Clock3 },
    ],
  },
  {
    label: 'Operations',
    items: [
      { label: 'Bookings', path: '/owner/bookings', icon: CalendarCheck2 },
      { label: 'Earnings', path: '/owner/earnings', icon: Wallet },
    ],
  },
  {
    label: 'Account',
    items: [
      { label: 'Verification', path: '/owner/verification', icon: BadgeCheck },
      { label: 'My Profile', path: '/owner/profile', icon: UserRound },
      { label: 'Settings', path: '/owner/settings', icon: Settings },
    ],
  },
]

const ownerPageMetadata: Array<OwnerPageMetadata & { path: string }> = [
  { path: '/owner/dashboard', title: 'Dashboard', section: 'Overview' },
  { path: '/owner/properties', title: 'My Properties', section: 'Parking Management' },
  { path: '/owner/properties/add', title: 'Add Parking', section: 'Parking Management' },
  { path: '/owner/availability', title: 'Availability', section: 'Parking Management' },
  { path: '/owner/bookings', title: 'Bookings', section: 'Operations' },
  { path: '/owner/earnings', title: 'Earnings', section: 'Operations' },
  { path: '/owner/verification', title: 'Verification', section: 'Account' },
  { path: '/owner/profile', title: 'My Profile', section: 'Account' },
  { path: '/owner/settings', title: 'Settings', section: 'Account' },
]

function normalizePath(pathname: string): string {
  return pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
}

export function getOwnerPageMetadata(pathname: string): OwnerPageMetadata {
  const path = normalizePath(pathname)

  if (/^\/owner\/properties\/edit\/[^/]+$/.test(path)) {
    return { title: 'Edit Parking', section: 'Parking Management' }
  }

  return ownerPageMetadata.find((page) => page.path === path) ?? {
    title: 'Dashboard',
    section: 'Overview',
  }
}

export function isOwnerNavigationItemActive(pathname: string, itemPath: string): boolean {
  const path = normalizePath(pathname)

  if (itemPath === '/owner/properties') {
    return path === itemPath || /^\/owner\/properties\/edit\/[^/]+$/.test(path)
  }

  return path === itemPath
}