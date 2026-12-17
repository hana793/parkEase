import { lazy, Suspense } from 'react'
import type { ReactNode } from 'react'
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import AdminLayout from '../layouts/AdminLayout'
import OwnerLayout from '../layouts/OwnerLayout'

const AdminSettings = lazy(() => import('../features/admin/Settings'))
const AuditLogs = lazy(() => import('../features/admin/AuditLogs'))
const AdminDashboard = lazy(() => import('../features/admin/AdminDashboard'))
const Complaints = lazy(() => import('../features/admin/Complaints'))
const ManageBookings = lazy(() => import('../features/admin/ManageBookings'))
const ManageOwners = lazy(() => import('../features/admin/ManageOwners'))
const ManageUsers = lazy(() => import('../features/admin/ManageUsers'))
const OwnerVerification = lazy(() => import('../features/admin/OwnerVerification'))
const Payments = lazy(() => import('../features/admin/Payments'))
const PropertyApproval = lazy(() => import('../features/admin/PropertyApproval'))
const Reports = lazy(() => import('../features/admin/Reports'))
const Settlements = lazy(() => import('../features/admin/Settlements'))
const AddProperty = lazy(() => import('../features/owner/AddProperty'))
const Availability = lazy(() => import('../features/owner/Availability'))
const Bookings = lazy(() => import('../features/owner/Bookings'))
const Dashboard = lazy(() => import('../features/owner/Dashboard'))
const Earnings = lazy(() => import('../features/owner/Earnings'))
const EditProperty = lazy(() => import('../features/owner/EditProperty'))
const Profile = lazy(() => import('../features/owner/Profile'))
const Properties = lazy(() => import('../features/owner/Properties'))
const Settings = lazy(() => import('../features/owner/Settings'))
const Verification = lazy(() => import('../features/owner/Verification'))

function RouteLoadingFallback() {
  return (
    <div
      aria-label="Loading page"
      className="flex min-h-[40vh] items-center justify-center"
      role="status"
    >
      <span className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-600 shadow-sm">
        Loading page…
      </span>
    </div>
  )
}

function SuspendedRoute({ children }: { children: ReactNode }) {
  return <Suspense fallback={<RouteLoadingFallback />}>{children}</Suspense>
}

function NotFound() {
  const { pathname } = useLocation()
  const isAdminPath = pathname === '/admin' || pathname.startsWith('/admin/')
  const isOwnerPath = pathname === '/owner' || pathname.startsWith('/owner/')
  const dashboardPath = isAdminPath
    ? '/admin/dashboard'
    : isOwnerPath
      ? '/owner/dashboard'
      : '/owner/dashboard'

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-6">
      <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">Page not found</p>
        <h1 className="mt-3 text-2xl font-semibold text-slate-900">We couldn&apos;t find that page</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          The address may be incorrect, or the page may have moved.
        </p>
        <Link
          className="mt-6 inline-flex rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          to={dashboardPath}
        >
          Go to dashboard
        </Link>
      </div>
    </main>
  )
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate replace to="/owner/dashboard" />} />
      <Route element={<AdminLayout />} path="/admin">
        <Route index element={<Navigate replace to="dashboard" />} />
        <Route element={<SuspendedRoute><AdminDashboard /></SuspendedRoute>} path="dashboard" />
        <Route element={<SuspendedRoute><ManageUsers /></SuspendedRoute>} path="customers" />
        <Route element={<SuspendedRoute><ManageOwners /></SuspendedRoute>} path="owners" />
        <Route element={<SuspendedRoute><OwnerVerification /></SuspendedRoute>} path="verification" />
        <Route element={<SuspendedRoute><PropertyApproval /></SuspendedRoute>} path="properties" />
        <Route element={<SuspendedRoute><ManageBookings /></SuspendedRoute>} path="bookings" />
        <Route element={<SuspendedRoute><Payments /></SuspendedRoute>} path="payments" />
        <Route element={<SuspendedRoute><Settlements /></SuspendedRoute>} path="settlements" />
        <Route element={<SuspendedRoute><Complaints /></SuspendedRoute>} path="complaints" />
        <Route element={<SuspendedRoute><Reports /></SuspendedRoute>} path="reports" />
        <Route element={<SuspendedRoute><AuditLogs /></SuspendedRoute>} path="audit-logs" />
        <Route element={<SuspendedRoute><AdminSettings /></SuspendedRoute>} path="settings" />
      </Route>
      <Route element={<OwnerLayout />} path="/owner">
        <Route index element={<Navigate replace to="/owner/dashboard" />} />
        <Route element={<SuspendedRoute><Dashboard /></SuspendedRoute>} path="dashboard" />
        <Route element={<SuspendedRoute><Properties /></SuspendedRoute>} path="properties" />
        <Route element={<SuspendedRoute><AddProperty /></SuspendedRoute>} path="properties/add" />
        <Route element={<SuspendedRoute><EditProperty /></SuspendedRoute>} path="properties/edit/:id" />
        <Route element={<SuspendedRoute><Availability /></SuspendedRoute>} path="availability" />
        <Route element={<SuspendedRoute><Bookings /></SuspendedRoute>} path="bookings" />
        <Route element={<SuspendedRoute><Earnings /></SuspendedRoute>} path="earnings" />
        <Route element={<SuspendedRoute><Verification /></SuspendedRoute>} path="verification" />
        <Route element={<SuspendedRoute><Profile /></SuspendedRoute>} path="profile" />
        <Route element={<SuspendedRoute><Settings /></SuspendedRoute>} path="settings" />
      </Route>
      <Route element={<NotFound />} path="*" />
    </Routes>
  )
}

export default AppRoutes