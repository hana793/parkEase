import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import CustomerFooter from '../components/customer/CustomerFooter'
import CustomerNavbar from '../components/customer/CustomerNavbar'
import { customerNotificationsDemoData } from '../data/customerNotificationsMockData'
import type { CustomerNotification } from '../types/customerNotification.types'

function CustomerLayout() {
  const [notifications, setNotifications] = useState<CustomerNotification[]>(
    () => customerNotificationsDemoData.map((notification) => ({ ...notification })),
  )
  const unreadNotificationCount = notifications.filter((notification) => !notification.isRead).length

  function markNotificationRead(id: string, isRead: boolean) {
    setNotifications((current) => current.map((notification) => (
      notification.id === id ? { ...notification, isRead } : notification
    )))
  }

  function markAllNotificationsRead() {
    setNotifications((current) => current.map((notification) => (
      notification.isRead ? notification : { ...notification, isRead: true }
    )))
  }

  function deleteNotification(id: string) {
    setNotifications((current) => current.filter((notification) => notification.id !== id))
  }

  const notificationsContext = {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
  }

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-[#F8FAFC]">
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-blue-700 focus:shadow-lg"
        href="#customer-main"
      >
        Skip to main content
      </a>
      <CustomerNavbar unreadNotificationCount={unreadNotificationCount} />
      <main
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 sm:py-9 lg:px-8 lg:py-10"
        id="customer-main"
        tabIndex={-1}
      >
        <Outlet context={notificationsContext} />
      </main>
      <CustomerFooter />
    </div>
  )
}

export default CustomerLayout
