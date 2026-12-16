import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import Navbar from '../components/owner/Navbar'
import Sidebar from '../components/owner/Sidebar'

function OwnerLayout() {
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
          aria-label="Close navigation menu"
          className="fixed inset-0 z-30 cursor-default bg-slate-950/50 md:hidden"
          onClick={closeMobileSidebar}
          type="button"
        />
      )}
      <Sidebar
        collapsed={sidebarCollapsed}
        mobileOpen={mobileSidebarOpen}
        onMobileClose={closeMobileSidebar}
      />
      <div
        className={`min-h-screen min-w-0 transition-[margin-left] duration-300 ease-in-out ${
          sidebarCollapsed ? 'md:ml-20' : 'md:ml-[260px]'
        }`}
      >
        <Navbar onSidebarToggle={toggleSidebar} />
        <main className="min-w-0 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default OwnerLayout