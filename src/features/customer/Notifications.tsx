import { useState } from 'react'
import {
  Bell,
  CalendarClock,
  Check,
  CheckCheck,
  Inbox,
  Mail,
  MailOpen,
  Megaphone,
  Trash2,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useOutletContext } from 'react-router-dom'
import type {
  CustomerNotification,
  CustomerNotificationCategory,
  CustomerNotificationFilter,
  CustomerNotificationsOutletContext,
} from '../../types/customerNotification.types'
import { formatDate } from '../../utils/formatDate'

const categoryDetails: Record<
  CustomerNotificationCategory,
  { label: string; icon: LucideIcon; className: string }
> = {
  'booking-update': {
    label: 'Booking Updates',
    icon: Check,
    className: 'bg-blue-50 text-blue-800',
  },
  'parking-reminder': {
    label: 'Parking Reminders',
    icon: CalendarClock,
    className: 'bg-violet-50 text-violet-800',
  },
  'general-announcement': {
    label: 'General Announcements',
    icon: Megaphone,
    className: 'bg-amber-50 text-amber-800',
  },
}

const filters: { id: CustomerNotificationFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
  { id: 'read', label: 'Read' },
]

function getCategoryDetails(category: CustomerNotificationCategory) {
  return categoryDetails[category]
}

function formatNotificationDate(date: string): string {
  return formatDate(date, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}

function NotificationCard({
  notification,
  onDelete,
  onMarkRead,
}: {
  notification: CustomerNotification
  onDelete: (id: string) => void
  onMarkRead: (id: string, isRead: boolean) => void
}) {
  const { label: categoryLabel, icon: CategoryIcon, className: categoryClassName } =
    getCategoryDetails(notification.category)

  return (
    <article
      className={`rounded-2xl border p-4 shadow-sm transition sm:p-5 ${
        notification.isRead
          ? 'border-[#E2E8F0] bg-white'
          : 'border-blue-200 bg-blue-50/50'
      }`}
    >
      <div className="flex items-start gap-3 sm:gap-4">
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
            notification.isRead ? 'bg-slate-100 text-slate-600' : 'bg-blue-100 text-blue-700'
          }`}
        >
          <CategoryIcon aria-hidden="true" size={20} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <h3 className="break-words text-base font-semibold text-[#0F172A]">
                {notification.title}
              </h3>
              <p className="mt-1.5 whitespace-pre-line text-sm leading-6 text-slate-600">
                {notification.description}
              </p>
            </div>
            <span
              className={`inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                notification.isRead
                  ? 'bg-slate-100 text-slate-600'
                  : 'bg-blue-100 text-blue-800'
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${
                  notification.isRead ? 'bg-slate-400' : 'bg-blue-600'
                }`}
              />
              {notification.isRead ? 'Read' : 'Unread'}
            </span>
          </div>

          <div className="mt-4 flex flex-col gap-3 border-t border-slate-200/80 pt-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-medium ${categoryClassName}`}>
                <CategoryIcon aria-hidden="true" size={14} />
                {categoryLabel}
              </span>
              <time dateTime={notification.createdAt}>
                {formatNotificationDate(notification.createdAt)} IST
              </time>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                aria-label={`${notification.isRead ? 'Mark unread' : 'Mark read'}: ${notification.title}`}
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                onClick={() => onMarkRead(notification.id, !notification.isRead)}
                type="button"
              >
                {notification.isRead
                  ? <MailOpen aria-hidden="true" size={15} />
                  : <Mail aria-hidden="true" size={15} />}
                Mark as {notification.isRead ? 'Unread' : 'Read'}
              </button>
              <button
                aria-label={`Delete notification: ${notification.title}`}
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
                onClick={() => onDelete(notification.id)}
                type="button"
              >
                <Trash2 aria-hidden="true" size={15} />
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}

function Notifications() {
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
  } = useOutletContext<CustomerNotificationsOutletContext>()
  const [filter, setFilter] = useState<CustomerNotificationFilter>('all')
  const unreadCount = notifications.filter((notification) => !notification.isRead).length
  const readCount = notifications.length - unreadCount
  const filteredNotifications = notifications.filter((notification) => {
    if (filter === 'unread') {
      return !notification.isRead
    }
    if (filter === 'read') {
      return notification.isRead
    }
    return true
  })
  const filterCounts: Record<CustomerNotificationFilter, number> = {
    all: notifications.length,
    read: readCount,
    unread: unreadCount,
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-6 sm:space-y-8">
      <header className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-7">
        <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
          <Bell aria-hidden="true" size={15} />
          Customer notifications
        </span>
        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
              Notifications
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#64748B]">
              Review booking updates, parking reminders, and general announcements.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
              Demo notifications · sample data only
            </span>
            <span
              aria-live="polite"
              className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-800"
            >
              {unreadCount} unread
            </span>
          </div>
        </div>
        <p className="mt-4 text-xs text-slate-500">
          Times are displayed in India Standard Time (IST). These are not live alerts.
        </p>
      </header>

      <section
        aria-label="Notification filters and actions"
        className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-sm sm:p-5"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div aria-label="Filter notifications" className="flex flex-wrap gap-2" role="group">
            {filters.map(({ id, label }) => (
              <button
                aria-pressed={filter === id}
                className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                  filter === id
                    ? 'border-blue-200 bg-blue-50 text-blue-800'
                    : 'border-[#E2E8F0] bg-white text-slate-600 hover:bg-slate-50'
                }`}
                key={id}
                onClick={() => setFilter(id)}
                type="button"
              >
                {label}
                <span className="rounded-full bg-white px-2 py-0.5 text-xs text-slate-600">
                  {filterCounts[id]}
                </span>
              </button>
            ))}
          </div>
          <button
            className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-xl bg-[#2563EB] px-4 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 sm:self-auto"
            disabled={unreadCount === 0}
            onClick={markAllNotificationsRead}
            type="button"
          >
            <CheckCheck aria-hidden="true" size={17} />
            Mark All as Read
          </button>
        </div>
      </section>

      <section aria-label={`${filter} notifications`} aria-live="polite" className="space-y-3">
        {notifications.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
              <Inbox aria-hidden="true" size={23} />
            </span>
            <h2 className="mt-4 text-base font-semibold text-[#0F172A]">No notifications yet</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              No demo notifications remain in the local list. This page does not receive live alerts.
            </p>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
              <Inbox aria-hidden="true" size={23} />
            </span>
            <h2 className="mt-4 text-base font-semibold text-[#0F172A]">
              {filter === 'unread' ? 'No unread notifications' : 'No read notifications'}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              {filter === 'unread'
                ? 'You have read all notifications in this demo list.'
                : 'No notifications have been marked as read yet.'}
            </p>
          </div>
        ) : (
          filteredNotifications.map((notification) => (
            <NotificationCard
              key={notification.id}
              notification={notification}
              onDelete={deleteNotification}
              onMarkRead={markNotificationRead}
            />
          ))
        )}
      </section>
    </div>
  )
}

export default Notifications
