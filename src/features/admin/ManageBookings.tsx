import { useEffect, useMemo, useState } from 'react'
import {
  Ban,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Eye,
  IndianRupee,
  Search,
  X,
  XCircle,
} from 'lucide-react'
import type { DataTableColumn } from '../../components/common/DataTable'
import DataTable from '../../components/common/DataTable'
import StatCard from '../../components/common/StatCard'
import {
  adminBookingRecords,
  adminCustomerRecords,
  adminPropertyApprovalRecords,
} from '../../data/adminMockData'
import type {
  AdminBookingRecord,
  AdminBookingStatus,
  AdminPaymentStatus,
} from '../../types/admin.types'
import { formatCurrency } from '../../utils/formatCurrency'
import { formatDate, getIndiaDateKey } from '../../utils/formatDate'

type BookingStatusFilter = 'All' | AdminBookingStatus
type PaymentStatusFilter = 'All' | AdminPaymentStatus
type ActiveDialog = 'details' | 'cancel' | null

const bookingStatusFilters: BookingStatusFilter[] = [
  'All',
  'Confirmed',
  'Checked In',
  'Completed',
  'Cancelled',
]
const paymentStatusFilters: PaymentStatusFilter[] = [
  'All',
  'Paid',
  'Pending',
  'Failed',
  'Refunded',
]
const pageSizeOptions = [5, 10, 20]

const bookingStatusStyles: Record<AdminBookingStatus, string> = {
  Confirmed: 'bg-blue-50 text-blue-700 ring-blue-600/10',
  'Checked In': 'bg-orange-50 text-orange-700 ring-orange-600/10',
  Completed: 'bg-emerald-50 text-emerald-700 ring-emerald-600/10',
  Cancelled: 'bg-red-50 text-red-700 ring-red-600/10',
}

const paymentStatusStyles: Record<AdminPaymentStatus, string> = {
  Paid: 'bg-emerald-50 text-emerald-700 ring-emerald-600/10',
  Pending: 'bg-amber-50 text-amber-700 ring-amber-600/10',
  Failed: 'bg-red-50 text-red-700 ring-red-600/10',
  Refunded: 'bg-slate-100 text-slate-600 ring-slate-500/10',
}

function BookingStatusBadge({ status }: { status: AdminBookingStatus }) {
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ${bookingStatusStyles[status]}`}>
      {status}
    </span>
  )
}

function PaymentStatusBadge({ status }: { status: AdminPaymentStatus }) {
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ${paymentStatusStyles[status]}`}>
      {status}
    </span>
  )
}

function formatDuration(hours: number): string {
  const minutes = Math.round(hours * 60)
  const wholeHours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60

  if (wholeHours === 0) {
    return `${remainingMinutes} min`
  }
  if (remainingMinutes === 0) {
    return `${wholeHours} hr`
  }

  return `${wholeHours} hr ${remainingMinutes} min`
}

function getCustomer(booking: AdminBookingRecord) {
  return adminCustomerRecords.find((customer) => customer.id === booking.customerId)
}

function getProperty(booking: AdminBookingRecord) {
  return adminPropertyApprovalRecords.find((property) => property.id === booking.propertyId)
}

function getPropertyAddress(booking: AdminBookingRecord): string {
  const property = getProperty(booking)
  if (!property) {
    return 'Property record unavailable'
  }

  const { location } = property.data
  const streetAddress = [location.addressLine1, location.addressLine2, location.area]
    .filter(Boolean)
    .join(', ')

  return `${streetAddress}, ${location.city}, ${location.state} ${location.pinCode}, ${location.country}`
}

function canCancelBooking(booking: AdminBookingRecord): boolean {
  return booking.status === 'Confirmed'
}

interface BookingDetailsProps {
  booking: AdminBookingRecord
  onClose: () => void
  onRequestCancellation: () => void
}

function BookingDetails({ booking, onClose, onRequestCancellation }: BookingDetailsProps) {
  const customer = getCustomer(booking)
  const property = getProperty(booking)
  const propertyName = property?.data.basic.name ?? 'Property record unavailable'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <section
        aria-labelledby="booking-details-title"
        aria-modal="true"
        className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-xl sm:p-6"
        role="dialog"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-blue-600">
              Booking details · demonstration data
            </p>
            <h2 className="mt-1 truncate text-xl font-semibold text-slate-900" id="booking-details-title">
              {booking.bookingReference}
            </h2>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <BookingStatusBadge status={booking.status} />
            <button
              aria-label="Close booking details"
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600"
              onClick={onClose}
              type="button"
            >
              Close
            </button>
          </div>
        </div>

        <div className="mt-5 grid gap-5 border-t border-slate-100 pt-5 md:grid-cols-2">
          <section aria-labelledby="booking-info-title" className="min-w-0">
            <h3 className="text-sm font-semibold text-slate-900" id="booking-info-title">
              Booking information
            </h3>
            <dl className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-xs text-slate-500">Booking ID</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">{booking.id}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Created</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">
                  {formatDate(booking.bookingCreatedAt, {
                    day: '2-digit',
                    hour: 'numeric',
                    minute: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Parking start</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">
                  {formatDate(booking.arrivalAt, {
                    day: '2-digit',
                    hour: 'numeric',
                    minute: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Parking end</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">
                  {formatDate(booking.parkingEndAt, {
                    day: '2-digit',
                    hour: 'numeric',
                    minute: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Duration</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">
                  {formatDuration(booking.durationHours)}
                </dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="customer-info-title" className="min-w-0">
            <h3 className="text-sm font-semibold text-slate-900" id="customer-info-title">
              Customer information
            </h3>
            <dl className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-xs text-slate-500">Customer name</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">
                  {customer?.name ?? 'Customer record unavailable'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Customer ID</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">{booking.customerId}</dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs text-slate-500">Email</dt>
                <dd className="mt-1 break-all text-sm font-medium text-slate-800">
                  {customer?.email ?? 'Unavailable'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Phone</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">
                  {customer?.phone ?? 'Unavailable'}
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-[11px] text-slate-400">Fictional demo contact details.</p>
          </section>

          <section aria-labelledby="property-info-title" className="min-w-0">
            <h3 className="text-sm font-semibold text-slate-900" id="property-info-title">
              Parking property
            </h3>
            <dl className="mt-3 grid gap-3">
              <div>
                <dt className="text-xs text-slate-500">Property name</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">{propertyName}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Property ID</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">{booking.propertyId}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Address</dt>
                <dd className="mt-1 text-sm leading-5 text-slate-700">{getPropertyAddress(booking)}</dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="vehicle-info-title" className="min-w-0">
            <h3 className="text-sm font-semibold text-slate-900" id="vehicle-info-title">
              Vehicle information
            </h3>
            <dl className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-xs text-slate-500">Registration</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">{booking.vehicleNumber}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Vehicle type</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">{booking.vehicleType}</dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="payment-info-title" className="min-w-0 md:col-span-2">
            <h3 className="text-sm font-semibold text-slate-900" id="payment-info-title">
              Payment information
            </h3>
            <dl className="mt-3 grid gap-3 sm:grid-cols-3">
              <div>
                <dt className="text-xs text-slate-500">Booking amount</dt>
                <dd className="mt-1 text-sm font-semibold text-slate-800">
                  {formatCurrency(booking.amount)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Payment status</dt>
                <dd className="mt-1"><PaymentStatusBadge status={booking.paymentStatus} /></dd>
              </div>
              {booking.transactionReference && (
                <div>
                  <dt className="text-xs text-slate-500">Transaction reference</dt>
                  <dd className="mt-1 text-sm font-medium text-slate-800">
                    {booking.transactionReference}
                  </dd>
                </div>
              )}
            </dl>
          </section>
        </div>

        {booking.cancellation && (
          <p className="mt-5 rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-xs leading-5 text-red-800">
            Demonstration cancellation recorded {formatDate(booking.cancellation.cancelledAt, {
              day: '2-digit',
              hour: 'numeric',
              minute: '2-digit',
              month: 'short',
              year: 'numeric',
            })}. No real booking or payment was affected.
          </p>
        )}

        {canCancelBooking(booking) && (
          <div className="mt-5 flex justify-end border-t border-slate-100 pt-4">
            <button
              className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3.5 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-600"
              onClick={onRequestCancellation}
              type="button"
            >
              <Ban aria-hidden="true" size={16} />
              Cancel Booking
            </button>
          </div>
        )}
      </section>
    </div>
  )
}

interface CancellationConfirmationProps {
  booking: AdminBookingRecord
  onClose: () => void
  onConfirm: () => void
}

function CancellationConfirmation({
  booking,
  onClose,
  onConfirm,
}: CancellationConfirmationProps) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <section
        aria-labelledby="cancel-booking-title"
        aria-modal="true"
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl sm:p-6"
        role="dialog"
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-50 text-amber-600">
          <Ban aria-hidden="true" size={20} />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-slate-900" id="cancel-booking-title">
          Cancel this demo booking?
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          This will mark <span className="font-semibold">{booking.bookingReference}</span> as
          cancelled in this page only. It will not contact a backend, notify a customer, or issue a refund.
        </p>
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            className="rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600"
            onClick={onClose}
            type="button"
          >
            Keep booking
          </button>
          <button
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
            onClick={onConfirm}
            type="button"
          >
            <X aria-hidden="true" size={16} />
            Confirm demo cancellation
          </button>
        </div>
      </section>
    </div>
  )
}

function ManageBookings() {
  const [bookings, setBookings] = useState<AdminBookingRecord[]>(adminBookingRecords)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<BookingStatusFilter>('All')
  const [paymentFilter, setPaymentFilter] = useState<PaymentStatusFilter>('All')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [pageSize, setPageSize] = useState(5)
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null)
  const [cancellationBookingId, setCancellationBookingId] = useState<string | null>(null)
  const [actionNotice, setActionNotice] = useState('')

  const filteredBookings = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()

    return bookings.filter((booking) => {
      const customer = getCustomer(booking)
      const property = getProperty(booking)
      const matchesSearch = !query || [
        booking.bookingReference,
        customer?.name ?? '',
        property?.data.basic.name ?? '',
        booking.vehicleNumber,
      ].some((value) => value.toLocaleLowerCase().includes(query))
      const matchesBookingStatus = statusFilter === 'All' || booking.status === statusFilter
      const matchesPaymentStatus = paymentFilter === 'All' || booking.paymentStatus === paymentFilter
      const bookingDate = getIndiaDateKey(booking.bookingCreatedAt)
      const matchesStartDate = !dateFrom || bookingDate >= dateFrom
      const matchesEndDate = !dateTo || bookingDate <= dateTo

      return matchesSearch
        && matchesBookingStatus
        && matchesPaymentStatus
        && matchesStartDate
        && matchesEndDate
    })
  }, [bookings, dateFrom, dateTo, paymentFilter, search, statusFilter])

  const activeCount = bookings.filter(
    (booking) => booking.status === 'Confirmed' || booking.status === 'Checked In',
  ).length
  const completedCount = bookings.filter((booking) => booking.status === 'Completed').length
  const cancelledCount = bookings.filter((booking) => booking.status === 'Cancelled').length
  const revenue = bookings.reduce((total, booking) => {
    const isEligible = booking.status !== 'Cancelled' && booking.paymentStatus === 'Paid'
    return isEligible ? total + booking.amount : total
  }, 0)
  const totalPages = Math.max(1, Math.ceil(filteredBookings.length / pageSize))
  const pageStartIndex = (currentPage - 1) * pageSize
  const visibleBookings = filteredBookings.slice(pageStartIndex, pageStartIndex + pageSize)
  const firstVisibleRecord = filteredBookings.length === 0 ? 0 : pageStartIndex + 1
  const lastVisibleRecord = Math.min(pageStartIndex + pageSize, filteredBookings.length)

  const selectedBooking = bookings.find((booking) => booking.id === selectedBookingId) ?? null
  const cancellationBooking = bookings.find(
    (booking) => booking.id === cancellationBookingId,
  ) ?? null
  const activeDialog: ActiveDialog = cancellationBooking
    ? 'cancel'
    : selectedBooking ? 'details' : null

  useEffect(() => {
    if (!activeDialog) {
      return
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        if (cancellationBookingId) {
          setCancellationBookingId(null)
        } else {
          setSelectedBookingId(null)
        }
      }
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [activeDialog, cancellationBookingId])

  function updateSearch(value: string) {
    setSearch(value)
    setCurrentPage(1)
  }

  function updateStatusFilter(value: string) {
    const nextFilter = bookingStatusFilters.find((filter) => filter === value)
    if (nextFilter) {
      setStatusFilter(nextFilter)
      setCurrentPage(1)
    }
  }

  function updatePaymentFilter(value: string) {
    const nextFilter = paymentStatusFilters.find((filter) => filter === value)
    if (nextFilter) {
      setPaymentFilter(nextFilter)
      setCurrentPage(1)
    }
  }

  function clearFilters() {
    setSearch('')
    setStatusFilter('All')
    setPaymentFilter('All')
    setDateFrom('')
    setDateTo('')
    setCurrentPage(1)
  }

  function cancelBooking(booking: AdminBookingRecord) {
    if (!canCancelBooking(booking)) {
      return
    }

    const cancelledAt = new Date().toISOString()
    setBookings((currentBookings) => currentBookings.map((currentBooking) => (
      currentBooking.id === booking.id
        ? {
          ...currentBooking,
          status: 'Cancelled',
          cancellation: {
            cancelledAt,
            cancelledBy: 'Admin demonstration',
            reason: 'Cancelled using the Admin demonstration interface.',
          },
        }
        : currentBooking
    )))
    setActionNotice(
      `${booking.bookingReference} was marked cancelled in this demonstration. No real booking was cancelled and no refund was issued.`,
    )
    setCancellationBookingId(null)
    setSelectedBookingId(null)
    setCurrentPage(1)
  }

  const columns: DataTableColumn<AdminBookingRecord>[] = [
    {
      key: 'reference',
      header: 'Booking Reference',
      render: (booking) => (
        <span className="whitespace-nowrap font-semibold text-slate-800">
          {booking.bookingReference}
        </span>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (booking) => {
        const customer = getCustomer(booking)
        return (
          <div className="min-w-32">
            <p className="truncate font-medium text-slate-700">{customer?.name ?? 'Unavailable'}</p>
            <p className="mt-1 text-[11px] text-slate-400">{booking.customerId}</p>
          </div>
        )
      },
    },
    {
      key: 'property',
      header: 'Parking Property',
      render: (booking) => (
        <span className="block max-w-48 truncate" title={getProperty(booking)?.data.basic.name}>
          {getProperty(booking)?.data.basic.name ?? 'Unavailable'}
        </span>
      ),
    },
    {
      key: 'vehicle',
      header: 'Vehicle',
      render: (booking) => (
        <div className="whitespace-nowrap">
          <p className="font-medium text-slate-700">{booking.vehicleNumber}</p>
          <p className="mt-1 text-[11px] text-slate-400">{booking.vehicleType}</p>
        </div>
      ),
    },
    {
      key: 'bookingDate',
      header: 'Booking Date',
      render: (booking) => (
        <span className="whitespace-nowrap">
          {formatDate(booking.bookingCreatedAt, { day: '2-digit', month: 'short', year: 'numeric' })}
        </span>
      ),
    },
    {
      key: 'amount',
      header: 'Booking Amount',
      headerClassName: 'text-right',
      cellClassName: 'whitespace-nowrap text-right font-semibold text-slate-800',
      render: (booking) => formatCurrency(booking.amount),
    },
    {
      key: 'paymentStatus',
      header: 'Payment Status',
      render: (booking) => <PaymentStatusBadge status={booking.paymentStatus} />,
    },
    {
      key: 'bookingStatus',
      header: 'Booking Status',
      render: (booking) => <BookingStatusBadge status={booking.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      headerClassName: 'text-right',
      cellClassName: 'text-right',
      render: (booking) => (
        <div className="flex items-center justify-end gap-1">
          <button
            aria-label={`View booking ${booking.bookingReference} details`}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 font-semibold text-blue-600 transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600"
            onClick={() => setSelectedBookingId(booking.id)}
            type="button"
          >
            <Eye aria-hidden="true" size={14} />
            View
          </button>
          {canCancelBooking(booking) && (
            <button
              aria-label={`Cancel booking ${booking.bookingReference}`}
              className="rounded-lg p-1.5 text-red-700 transition hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-600"
              onClick={() => setCancellationBookingId(booking.id)}
              title="Cancel demo booking"
              type="button"
            >
              <XCircle aria-hidden="true" size={16} />
            </button>
          )}
        </div>
      ),
    },
  ]

  const summaryCards = [
    {
      title: 'Total Bookings',
      value: bookings.length,
      description: 'Bookings in the demonstration data',
      icon: CalendarDays,
      tone: 'blue' as const,
    },
    {
      title: 'Active Bookings',
      value: activeCount,
      description: 'Confirmed or checked in',
      icon: Clock3,
      tone: 'orange' as const,
    },
    {
      title: 'Completed Bookings',
      value: completedCount,
      description: 'Parking sessions completed',
      icon: CheckCircle2,
      tone: 'green' as const,
    },
    {
      title: 'Cancelled Bookings',
      value: cancelledCount,
      description: 'Includes demo cancellations',
      icon: XCircle,
      tone: 'purple' as const,
    },
    {
      title: 'Total Booking Revenue',
      value: formatCurrency(revenue),
      description: 'Eligible successful payments only',
      icon: IndianRupee,
      tone: 'emerald' as const,
    },
  ]

  const hasFilters = Boolean(search || statusFilter !== 'All' || paymentFilter !== 'All' || dateFrom || dateTo)

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-6">
      <section className="min-w-0">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-700">
          <CalendarDays aria-hidden="true" size={13} />
          Demonstration data
        </span>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#0F172A] sm:text-[28px]">
          Bookings Management
        </h2>
        <p className="mt-1.5 text-sm leading-6 text-[#64748B]">
          Search reservations, review booking and payment details, and manage demo statuses.
        </p>
      </section>

      {actionNotice && (
        <div
          aria-live="polite"
          className="flex items-start justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          role="status"
        >
          <span>{actionNotice}</span>
          <button
            aria-label="Dismiss cancellation notification"
            className="shrink-0 rounded p-1 text-emerald-800 hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-emerald-700"
            onClick={() => setActionNotice('')}
            type="button"
          >
            <X aria-hidden="true" size={16} />
          </button>
        </div>
      )}

      <section
        aria-label="Booking summary"
        className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5"
      >
        {summaryCards.map((card) => (
          <StatCard
            description={card.description}
            icon={card.icon}
            key={card.title}
            title={card.title}
            tone={card.tone}
            value={typeof card.value === 'number' ? card.value.toLocaleString('en-IN') : card.value}
          />
        ))}
      </section>

      <section className="min-w-0 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5">
          <h3 className="text-base font-semibold text-[#0F172A]">Booking Records</h3>
          <p className="mt-1 text-xs text-[#64748B]">
            Search and combine booking, payment, and booking-created date filters.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(240px,1.5fr)_repeat(4,minmax(140px,1fr))_auto]">
          <label className="relative min-w-0">
            <span className="sr-only">Search bookings</span>
            <Search
              aria-hidden="true"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={16}
            />
            <input
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              onChange={(event) => updateSearch(event.currentTarget.value)}
              placeholder="Reference, customer, property, vehicle..."
              type="search"
              value={search}
            />
          </label>

          <label>
            <span className="sr-only">Filter by booking status</span>
            <select
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              onChange={(event) => updateStatusFilter(event.currentTarget.value)}
              value={statusFilter}
            >
              {bookingStatusFilters.map((filter) => (
                <option key={filter} value={filter}>{filter === 'All' ? 'All booking statuses' : filter}</option>
              ))}
            </select>
          </label>

          <label>
            <span className="sr-only">Filter by payment status</span>
            <select
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              onChange={(event) => updatePaymentFilter(event.currentTarget.value)}
              value={paymentFilter}
            >
              {paymentStatusFilters.map((filter) => (
                <option key={filter} value={filter}>{filter === 'All' ? 'All payment statuses' : filter}</option>
              ))}
            </select>
          </label>

          <label>
            <span className="sr-only">Bookings created from date</span>
            <input
              aria-label="Bookings created from date"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              onChange={(event) => {
                setDateFrom(event.currentTarget.value)
                setCurrentPage(1)
              }}
              type="date"
              value={dateFrom}
            />
          </label>

          <label>
            <span className="sr-only">Bookings created through date</span>
            <input
              aria-label="Bookings created through date"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              onChange={(event) => {
                setDateTo(event.currentTarget.value)
                setCurrentPage(1)
              }}
              type="date"
              value={dateTo}
            />
          </label>

          <button
            className="h-10 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!hasFilters}
            onClick={clearFilters}
            type="button"
          >
            Clear filters
          </button>
        </div>
        <p className="mt-2 text-[11px] text-slate-400">
          Date range filters use booking creation dates in Asia/Kolkata.
        </p>

        <div className="mt-5">
          <DataTable
            caption="Admin bookings management records"
            columns={columns}
            emptyMessage="No bookings match your search and selected filters. Try changing or clearing the filters."
            getRowKey={(booking) => booking.id}
            rows={visibleBookings}
            tableClassName="w-full min-w-[1320px] border-collapse text-left"
          />
        </div>

        <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
            <p>
              Showing {firstVisibleRecord}–{lastVisibleRecord} of {filteredBookings.length} bookings
            </p>
            <label className="flex items-center gap-2">
              <span>Rows per page</span>
              <select
                className="rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-700 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
                onChange={(event) => {
                  const nextPageSize = pageSizeOptions.find(
                    (option) => option === Number(event.currentTarget.value),
                  )
                  if (nextPageSize) {
                    setPageSize(nextPageSize)
                    setCurrentPage(1)
                  }
                }}
                value={pageSize}
              >
                {pageSizeOptions.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </label>
          </div>
          <div aria-label="Bookings pagination" className="flex items-center gap-2">
            <button
              aria-label="Previous page"
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              disabled={currentPage <= 1 || filteredBookings.length === 0}
              onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              type="button"
            >
              Previous
            </button>
            <span aria-live="polite" className="min-w-20 text-center text-xs text-slate-600">
              Page {currentPage} of {totalPages}
            </span>
            <button
              aria-label="Next page"
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              disabled={currentPage >= totalPages || filteredBookings.length === 0}
              onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
              type="button"
            >
              Next
            </button>
          </div>
        </div>
      </section>

      {selectedBooking && (
        <BookingDetails
          booking={selectedBooking}
          onClose={() => setSelectedBookingId(null)}
          onRequestCancellation={() => setCancellationBookingId(selectedBooking.id)}
        />
      )}

      {cancellationBooking && (
        <CancellationConfirmation
          booking={cancellationBooking}
          onClose={() => setCancellationBookingId(null)}
          onConfirm={() => cancelBooking(cancellationBooking)}
        />
      )}
    </div>
  )
}

export default ManageBookings