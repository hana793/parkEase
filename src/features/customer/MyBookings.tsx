import { useMemo, useState } from 'react'
import { CalendarDays, Search, X } from 'lucide-react'
import BookingCard from '../../components/customer/BookingCard'
import { customerBookingHistoryDemoData } from '../../data/customerBookingHistoryMockData'
import { customerHomeParkingSamples } from '../../data/customerHomeMockData'
import type {
  CustomerBookingHistoryEntry,
  CustomerBookingStatus,
} from '../../types/customerBooking.types'

type BookingCategory = 'upcoming' | 'completed' | 'cancelled'
type BookingStatusFilter = 'all' | CustomerBookingStatus

const categories: { id: BookingCategory; label: string }[] = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
]

const categoryStatuses: Record<BookingCategory, CustomerBookingStatus[]> = {
  upcoming: ['pending', 'confirmed'],
  completed: ['completed'],
  cancelled: ['cancelled'],
}

const statusOptions: { value: BookingStatusFilter; label: string }[] = [
  { value: 'all', label: 'All statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

function getCategoryBookings(category: BookingCategory): CustomerBookingHistoryEntry[] {
  const statuses = categoryStatuses[category]
  return customerBookingHistoryDemoData.filter((booking) => statuses.includes(booking.status))
}

function MyBookings() {
  const [category, setCategory] = useState<BookingCategory>('upcoming')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<BookingStatusFilter>('all')
  const [expandedBookingId, setExpandedBookingId] = useState<string | null>(null)

  const categoryBookings = useMemo(() => getCategoryBookings(category), [category])
  const filteredBookings = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLocaleLowerCase()

    return categoryBookings.filter((booking) => (
      (!normalizedQuery || booking.parkingName.toLocaleLowerCase().includes(normalizedQuery))
      && (statusFilter === 'all' || booking.status === statusFilter)
    ))
  }, [categoryBookings, searchQuery, statusFilter])

  function clearSearchAndFilters() {
    setSearchQuery('')
    setStatusFilter('all')
    setExpandedBookingId(null)
  }

  function chooseCategory(nextCategory: BookingCategory) {
    setCategory(nextCategory)
    setExpandedBookingId(null)
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-6 sm:space-y-8">
      <header className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-7">
        <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
          <CalendarDays aria-hidden="true" size={15} />
          Booking history
        </span>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
          My bookings
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#64748B]">
          Review your upcoming, completed, and cancelled booking examples.
        </p>
        <p className="mt-4 inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
          Demo data only · these are not real bookings
        </p>
      </header>

      <section aria-label="Booking categories" className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {categories.map(({ id, label }) => {
          const isSelected = category === id
          const count = getCategoryBookings(id).length

          return (
            <button
              aria-pressed={isSelected}
              className={`flex min-h-12 items-center justify-between rounded-xl border px-4 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                isSelected
                  ? 'border-blue-200 bg-blue-50 text-blue-800'
                  : 'border-[#E2E8F0] bg-white text-slate-600 hover:bg-slate-50'
              }`}
              key={id}
              onClick={() => chooseCategory(id)}
              type="button"
            >
              <span>{label}</span>
              <span className="rounded-full bg-white px-2.5 py-1 text-xs text-slate-600">
                {count}
              </span>
            </button>
          )
        })}
      </section>

      <section
        aria-label={`${category} bookings`}
        className="rounded-3xl border border-[#E2E8F0] bg-slate-50/70 p-4 sm:p-6"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold capitalize text-[#0F172A]">{category} bookings</h2>
            <p className="mt-1 text-sm text-slate-500">
              {filteredBookings.length} demo {filteredBookings.length === 1 ? 'booking' : 'bookings'}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_12rem] lg:w-[min(100%,36rem)]">
            <label className="block min-w-0 text-sm font-medium text-slate-700" htmlFor="booking-search">
              Search property
              <span className="relative mt-1.5 block">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={17}
                />
                <input
                  className="min-h-11 w-full min-w-0 rounded-xl border border-[#E2E8F0] bg-white pl-10 pr-3 text-sm text-[#0F172A] outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                  id="booking-search"
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search by property name"
                  type="search"
                  value={searchQuery}
                />
              </span>
            </label>

            <label className="block text-sm font-medium text-slate-700" htmlFor="booking-status-filter">
              Filter by status
              <select
                className="mt-1.5 min-h-11 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A] outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                id="booking-status-filter"
                onChange={(event) => {
                  const selectedOption = statusOptions.find(
                    (option) => option.value === event.target.value,
                  )
                  setStatusFilter(selectedOption?.value ?? 'all')
                }}
                value={statusFilter}
              >
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {filteredBookings.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center sm:py-12">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
              <CalendarDays aria-hidden="true" size={22} />
            </span>
            <h3 className="mt-4 text-base font-semibold text-[#0F172A]">
              {searchQuery || statusFilter !== 'all'
                ? 'No demo bookings match these filters'
                : `No ${category} demo bookings`}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#64748B]">
              {searchQuery || statusFilter !== 'all'
                ? 'Try another property name or status, or clear your filters to see this category again.'
                : 'There are no sample records in this category right now.'}
            </p>
            {(searchQuery || statusFilter !== 'all') && (
              <button
                className="mt-4 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                onClick={clearSearchAndFilters}
                type="button"
              >
                <X aria-hidden="true" size={16} />
                Clear search and filters
              </button>
            )}
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            {filteredBookings.map((booking) => (
              <BookingCard
                booking={booking}
                expanded={expandedBookingId === booking.id}
                key={booking.id}
                onToggleDetails={() => setExpandedBookingId((current) => (
                  current === booking.id ? null : booking.id
                ))}
                parking={customerHomeParkingSamples.find((sample) => sample.id === booking.parkingId)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default MyBookings
