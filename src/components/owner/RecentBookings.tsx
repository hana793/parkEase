import { useMemo, useState } from 'react'
import { ArrowRight, CalendarClock } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { BookingStatus } from '../../types/booking.types'
import { mockBookings, mockParkingProperties } from '../../data/mockData'
import { formatCurrency } from '../../utils/formatCurrency'
import { formatDate } from '../../utils/formatDate'

type BookingFilter = BookingStatus | 'All'

const bookingStatuses: BookingStatus[] = ['Confirmed', 'Checked In', 'Completed', 'Cancelled']
const bookingFilters: BookingFilter[] = ['All', ...bookingStatuses]

const statusStyles: Record<BookingStatus, string> = {
  Confirmed: 'bg-blue-50 text-blue-700 ring-blue-600/10',
  'Checked In': 'bg-orange-50 text-orange-700 ring-orange-600/10',
  Completed: 'bg-emerald-50 text-emerald-700 ring-emerald-600/10',
  Cancelled: 'bg-red-50 text-red-700 ring-red-600/10',
}

function formatDuration(hours: number): string {
  const totalMinutes = Math.round(hours * 60)
  const wholeHours = Math.floor(totalMinutes / 60)
  const remainingMinutes = totalMinutes % 60

  if (wholeHours === 0) {
    return `${remainingMinutes}m`
  }

  return remainingMinutes === 0
    ? `${wholeHours}h`
    : `${wholeHours}h ${remainingMinutes}m`
}

function RecentBookings() {
  const [statusFilter, setStatusFilter] = useState<BookingFilter>('All')
  const bookings = useMemo(() => {
    const mostRecent = [...mockBookings]
      .sort((first, second) => Date.parse(second.arrivalAt) - Date.parse(first.arrivalAt))
      .filter((booking) => statusFilter === 'All' || booking.status === statusFilter)
      .slice(0, 5)

    return mostRecent.map((booking) => ({
      ...booking,
      propertyName: mockParkingProperties.find((property) => property.id === booking.propertyId)?.name
        ?? 'Unknown property',
    }))
  }, [statusFilter])

  return (
    <section className="min-w-0 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-[#0F172A]">Recent Bookings</h2>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">
              Sample data
            </span>
          </div>
          <p className="mt-1 text-xs text-[#64748B]">Latest activity across your properties</p>
        </div>
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="booking-status-filter">Filter bookings by status</label>
          <select
            className="max-w-[155px] rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            id="booking-status-filter"
            onChange={(event) => {
              const selectedFilter = bookingFilters.find((filter) => filter === event.currentTarget.value)
              if (selectedFilter) {
                setStatusFilter(selectedFilter)
              }
            }}
            value={statusFilter}
          >
            <option value="All">All statuses</option>
            {bookingStatuses.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
          <Link
            className="hidden items-center gap-1 rounded-lg px-2 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-50 sm:inline-flex"
            to="/owner/bookings"
          >
            View all
            <ArrowRight aria-hidden="true" size={14} />
          </Link>
        </div>
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-200 py-10 text-center">
          <p className="text-sm font-medium text-slate-700">No bookings match this status</p>
          <p className="mt-1 text-xs text-slate-500">Choose another filter to see recent activity.</p>
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[790px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  <th className="pb-3 pr-4">Booking ID</th>
                  <th className="pb-3 pr-4">Vehicle</th>
                  <th className="pb-3 pr-4">Property</th>
                  <th className="pb-3 pr-4">Arrival time</th>
                  <th className="pb-3 pr-4">Duration</th>
                  <th className="pb-3 pr-4 text-right">Amount</th>
                  <th className="pb-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((booking) => (
                  <tr className="text-xs text-slate-600" key={booking.id}>
                    <td className="py-3.5 pr-4 font-semibold text-slate-800">{booking.id}</td>
                    <td className="py-3.5 pr-4 font-medium text-slate-700">{booking.vehicleNumber}</td>
                    <td className="max-w-40 truncate py-3.5 pr-4" title={booking.propertyName}>
                      {booking.propertyName}
                    </td>
                    <td className="whitespace-nowrap py-3.5 pr-4">
                      {formatDate(booking.arrivalAt, {
                        day: '2-digit',
                        hour: 'numeric',
                        minute: '2-digit',
                        month: 'short',
                      })}
                    </td>
                    <td className="whitespace-nowrap py-3.5 pr-4">{formatDuration(booking.durationHours)}</td>
                    <td className="whitespace-nowrap py-3.5 pr-4 text-right font-semibold text-slate-800">
                      {formatCurrency(booking.amount)}
                    </td>
                    <td className="py-3.5 text-right">
                      <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ${statusStyles[booking.status]}`}>
                        {booking.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="space-y-3 lg:hidden">
            {bookings.map((booking) => (
              <li className="rounded-lg border border-slate-100 p-3.5" key={booking.id}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900">{booking.id}</p>
                    <p className="mt-1 text-xs text-slate-500">{booking.vehicleNumber}</p>
                  </div>
                  <span className={`inline-flex shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ${statusStyles[booking.status]}`}>
                    {booking.status}
                  </span>
                </div>
                <p className="mt-3 truncate text-xs font-medium text-slate-700">{booking.propertyName}</p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarClock aria-hidden="true" size={14} />
                    {formatDate(booking.arrivalAt, {
                      day: '2-digit',
                      hour: 'numeric',
                      minute: '2-digit',
                      month: 'short',
                    })}
                  </span>
                  <span>{formatDuration(booking.durationHours)}</span>
                  <span className="font-semibold text-slate-800">{formatCurrency(booking.amount)}</span>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <div className="mt-4 border-t border-slate-100 pt-3 sm:hidden">
        <Link
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 transition hover:text-blue-700"
          to="/owner/bookings"
        >
          View all bookings
          <ArrowRight aria-hidden="true" size={14} />
        </Link>
      </div>
    </section>
  )
}

export default RecentBookings