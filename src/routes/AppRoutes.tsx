import { Link, Navigate, Route, Routes } from 'react-router-dom'
import AdminSettings from '../features/admin/Settings'
import AuditLogs from '../features/admin/AuditLogs'
import AdminDashboard from '../features/admin/AdminDashboard'
import Complaints from '../features/admin/Complaints'
import ManageBookings from '../features/admin/ManageBookings'
import ManageOwners from '../features/admin/ManageOwners'
import ManageUsers from '../features/admin/ManageUsers'
import OwnerVerification from '../features/admin/OwnerVerification'
import Payments from '../features/admin/Payments'
import PropertyApproval from '../features/admin/PropertyApproval'
import Reports from '../features/admin/Reports'
import Settlements from '../features/admin/Settlements'
import AddProperty from '../features/owner/AddProperty'
import Availability from '../features/owner/Availability'
import Bookings from '../features/owner/Bookings'
import Dashboard from '../features/owner/Dashboard'
import Earnings from '../features/owner/Earnings'
import EditProperty from '../features/owner/EditProperty'
import Profile from '../features/owner/Profile'
import Properties from '../features/owner/Properties'
import Settings from '../features/owner/Settings'
import Verification from '../features/owner/Verification'
import AdminLayout from '../layouts/AdminLayout'
import OwnerLayout from '../layouts/OwnerLayout'

function NotFound() {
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
          to="/owner/dashboard"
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
        <Route element={<AdminDashboard />} path="dashboard" />
        <Route element={<ManageUsers />} path="customers" />
        <Route element={<ManageOwners />} path="owners" />
        <Route element={<OwnerVerification />} path="verification" />
        <Route element={<PropertyApproval />} path="properties" />
        <Route element={<ManageBookings />} path="bookings" />
        <Route element={<Payments />} path="payments" />
        <Route element={<Settlements />} path="settlements" />
        <Route element={<Complaints />} path="complaints" />
        <Route element={<Reports />} path="reports" />
        <Route element={<AuditLogs />} path="audit-logs" />
        <Route element={<AdminSettings />} path="settings" />
      </Route>
      <Route element={<OwnerLayout />} path="/owner">
        <Route index element={<Navigate replace to="/owner/dashboard" />} />
        <Route element={<Dashboard />} path="dashboard" />
        <Route element={<Properties />} path="properties" />
        <Route element={<AddProperty />} path="properties/add" />
        <Route element={<EditProperty />} path="properties/edit/:id" />
        <Route element={<Availability />} path="availability" />
        <Route element={<Bookings />} path="bookings" />
        <Route element={<Earnings />} path="earnings" />
        <Route element={<Verification />} path="verification" />
        <Route element={<Profile />} path="profile" />
        <Route element={<Settings />} path="settings" />
      </Route>
      <Route element={<NotFound />} path="*" />
    </Routes>
  )
}

export default AppRoutes