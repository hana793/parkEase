import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import AdminNavbar from '../components/admin/AdminNavbar'
import AdminSidebar from '../components/admin/AdminSidebar'
import DemoDataNotice from '../components/common/DemoDataNotice'

function AdminLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)

  useEffect(() => {
    if (!mobileSidebarOpen || window.matchMedia('(min-width: 768px)').matches) {
      return
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [mobileSidebarOpen])

  function toggleSidebar() {
    if (window.matchMedia('(min-width: 768px)').matches) {
      setSidebarCollapsed((collapsed) => !collapsed)
      return
    }

    setMobileSidebarOpen((open) => !open)
  }

  function closeMobileSidebar() {
    setMobileSidebarOpen(false)
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#F8FAFC]">
      {mobileSidebarOpen && (
        <button
          aria-label="Close admin navigation"
          className="fixed inset-0 z-30 cursor-default bg-slate-950/50 md:hidden"
          onClick={closeMobileSidebar}
          type="button"
        />
      )}
      <AdminSidebar
        collapsed={sidebarCollapsed}
        mobileOpen={mobileSidebarOpen}
        onMobileClose={closeMobileSidebar}
      />
      <div
        className={`min-h-screen min-w-0 transition-[margin-left] duration-200 ease-in-out ${
          sidebarCollapsed ? 'md:ml-20' : 'md:ml-[260px]'
        }`}
      >
        <AdminNavbar onSidebarToggle={toggleSidebar} />
        <main className="min-w-0 overflow-x-hidden px-4 py-6 sm:px-6 lg:px-8">
          <DemoDataNotice />
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AdminLayout