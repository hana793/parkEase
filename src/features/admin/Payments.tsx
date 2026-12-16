import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import {
  Building2,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  CreditCard,
  Download,
  Eye,
  IndianRupee,
  RotateCcw,
  Search,
  UserRound,
  X,
  XCircle,
} from 'lucide-react'
import type { DataTableColumn } from '../../components/common/DataTable'
import DataTable from '../../components/common/DataTable'
import StatCard from '../../components/common/StatCard'
import { adminPaymentRecords } from '../../data/adminPaymentMockData'
import {
  adminBookingRecords,
  adminCustomerRecords,
  adminPropertyApprovalRecords,
} from '../../data/adminMockData'
import type { AdminPaymentMethod, AdminPaymentRecord } from '../../data/adminPaymentMockData'
import type { AdminPaymentStatus } from '../../types/admin.types'
import { formatCurrency } from '../../utils/formatCurrency'
import { formatDate, getIndiaDateKey } from '../../utils/formatDate'

type PaymentStatusFilter = 'All' | AdminPaymentStatus
type PaymentMethodFilter = 'All' | AdminPaymentMethod
type RefundStatus = 'Refunded' | 'Request submitted' | 'Eligible for review' | 'Not applicable'
type ActiveDialog =
  | { kind: 'details'; payment: AdminPaymentRecord }
  | { kind: 'refund'; payment: AdminPaymentRecord }
  | null

const paymentStatusFilters: PaymentStatusFilter[] = ['All', 'Paid', 'Pending', 'Failed', 'Refunded']
const paymentMethodFilters: PaymentMethodFilter[] = [
  'All',
  'UPI',
  'Credit Card',
  'Debit Card',
  'Net Banking',
  'Wallet',
]
const pageSizeOptions = [5, 10, 20]

const paymentStatusStyles: Record<AdminPaymentStatus, string> = {
  Paid: 'bg-emerald-50 text-emerald-700 ring-emerald-600/10',
  Pending: 'bg-amber-50 text-amber-700 ring-amber-600/10',
  Failed: 'bg-red-50 text-red-700 ring-red-600/10',
  Refunded: 'bg-slate-100 text-slate-600 ring-slate-500/10',
}

const refundStatusStyles: Record<RefundStatus, string> = {
  Refunded: 'bg-slate-100 text-slate-700 ring-slate-500/10',
  'Request submitted': 'bg-blue-50 text-blue-700 ring-blue-600/10',
  'Eligible for review': 'bg-amber-50 text-amber-700 ring-amber-600/10',
  'Not applicable': 'bg-slate-50 text-slate-500 ring-slate-400/10',
}

function PaymentStatusBadge({ status }: { status: AdminPaymentStatus }) {
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ${paymentStatusStyles[status]}`}>
      {status}
    </span>
  )
}

function RefundStatusBadge({ status }: { status: RefundStatus }) {
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ${refundStatusStyles[status]}`}>
      {status}
    </span>
  )
}

function getBooking(payment: AdminPaymentRecord) {
  return adminBookingRecords.find((booking) => booking.id === payment.bookingId)
}

function getCustomer(payment: AdminPaymentRecord) {
  const booking = getBooking(payment)
  return booking
    ? adminCustomerRecords.find((customer) => customer.id === booking.customerId)
    : undefined
}

function getProperty(payment: AdminPaymentRecord) {
  const booking = getBooking(payment)
  return booking
    ? adminPropertyApprovalRecords.find((property) => property.id === booking.propertyId)
    : undefined
}

function getPropertyAddress(payment: AdminPaymentRecord): string {
  const property = getProperty(payment)
  if (!property) {
    return 'Property record unavailable'
  }

  const { location } = property.data
  const streetAddress = [location.addressLine1, location.addressLine2, location.area]
    .filter(Boolean)
    .join(', ')

  return `${streetAddress}, ${location.city}, ${location.state} ${location.pinCode}, ${location.country}`
}

function getRefundStatus(
  payment: AdminPaymentRecord,
  requestedRefundIds: string[],
): RefundStatus {
  if (payment.refundAmount > 0) {
    return 'Refunded'
  }
  if (requestedRefundIds.includes(payment.transactionId)) {
    return 'Request submitted'
  }
  return payment.paymentStatus === 'Paid' ? 'Eligible for review' : 'Not applicable'
}

function isSuccessfulCharge(payment: AdminPaymentRecord): boolean {
  return payment.paymentStatus === 'Paid' || payment.paymentStatus === 'Refunded'
}

function DialogFrame({
  children,
  labelledBy,
  onClose,
}: {
  children: ReactNode
  labelledBy: string
  onClose: () => void
}) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-3 sm:p-5"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <section
        aria-labelledby={labelledBy}
        aria-modal="true"
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-xl sm:p-6"
        role="dialog"
      >
        {children}
      </section>
    </div>
  )
}

function PaymentDetailsDialog({
  payment,
  refundStatus,
  onClose,
  onRequestRefund,
}: {
  payment: AdminPaymentRecord
  refundStatus: RefundStatus
  onClose: () => void
  onRequestRefund: () => void
}) {
  const booking = getBooking(payment)
  const customer = getCustomer(payment)
  const property = getProperty(payment)

  return (
    <DialogFrame labelledBy="payment-details-title" onClose={onClose}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
            Demonstration transaction
          </p>
          <h2 className="mt-1 text-xl font-semibold text-slate-900" id="payment-details-title">
            Payment details
          </h2>
          <p className="mt-1 text-sm text-slate-500">{payment.transactionId}</p>
        </div>
        <button
          aria-label="Close payment details"
          className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-blue-600"
          onClick={onClose}
          type="button"
        >
          <X aria-hidden="true" size={18} />
        </button>
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <section aria-labelledby="transaction-info-title" className="rounded-xl border border-slate-100 p-4">
          <h3 className="text-sm font-semibold text-slate-900" id="transaction-info-title">
            Transaction information
          </h3>
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs text-slate-500">Transaction ID</dt>
              <dd className="mt-1 break-all text-sm font-medium text-slate-800">{payment.transactionId}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Payment status</dt>
              <dd className="mt-1"><PaymentStatusBadge status={payment.paymentStatus} /></dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Payment date</dt>
              <dd className="mt-1 text-sm text-slate-800">
                {formatDate(payment.paymentDate, {
                  day: '2-digit',
                  hour: 'numeric',
                  minute: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Payment method</dt>
              <dd className="mt-1 text-sm text-slate-800">{payment.paymentMethod}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Payment amount</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">{formatCurrency(payment.amount)}</dd>
            </div>
          </dl>
        </section>

        <section aria-labelledby="associated-booking-title" className="rounded-xl border border-slate-100 p-4">
          <h3 className="text-sm font-semibold text-slate-900" id="associated-booking-title">
            Associated booking
          </h3>
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs text-slate-500">Booking reference</dt>
              <dd className="mt-1 text-sm font-medium text-slate-800">
                {booking?.bookingReference ?? 'Booking record unavailable'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Booking status</dt>
              <dd className="mt-1 text-sm text-slate-800">{booking?.status ?? 'Unavailable'}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Booking ID</dt>
              <dd className="mt-1 break-all text-sm text-slate-800">{payment.bookingId}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Property ID</dt>
              <dd className="mt-1 text-sm text-slate-800">{booking?.propertyId ?? 'Unavailable'}</dd>
            </div>
          </dl>
        </section>

        <section aria-labelledby="payment-customer-title" className="rounded-xl border border-slate-100 p-4">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900" id="payment-customer-title">
            <UserRound aria-hidden="true" className="text-slate-400" size={16} />
            Customer information
          </h3>
          <dl className="mt-3 grid gap-3">
            <div>
              <dt className="text-xs text-slate-500">Customer name</dt>
              <dd className="mt-1 text-sm font-medium text-slate-800">{customer?.name ?? 'Customer record unavailable'}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Customer ID</dt>
              <dd className="mt-1 text-sm text-slate-800">{booking?.customerId ?? 'Unavailable'}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Contact</dt>
              <dd className="mt-1 break-all text-sm text-slate-800">
                {customer ? `${customer.email} · ${customer.phone}` : 'Customer contact unavailable'}
              </dd>
            </div>
          </dl>
        </section>

        <section aria-labelledby="payment-property-title" className="rounded-xl border border-slate-100 p-4">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900" id="payment-property-title">
            <Building2 aria-hidden="true" className="text-slate-400" size={16} />
            Parking property
          </h3>
          <dl className="mt-3 grid gap-3">
            <div>
              <dt className="text-xs text-slate-500">Property name</dt>
              <dd className="mt-1 text-sm font-medium text-slate-800">
                {property?.data.basic.name ?? 'Property record unavailable'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Address</dt>
              <dd className="mt-1 text-sm leading-5 text-slate-700">{getPropertyAddress(payment)}</dd>
            </div>
          </dl>
        </section>

        <section aria-labelledby="refund-info-title" className="rounded-xl border border-slate-100 p-4 md:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900" id="refund-info-title">
              <RotateCcw aria-hidden="true" className="text-slate-400" size={16} />
              Refund monitoring
            </h3>
            <RefundStatusBadge status={refundStatus} />
          </div>
          <dl className="mt-3 grid gap-3 sm:grid-cols-3">
            <div>
              <dt className="text-xs text-slate-500">Recorded refund amount</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-800">{formatCurrency(payment.refundAmount)}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Refund reference</dt>
              <dd className="mt-1 break-all text-sm text-slate-800">
                {payment.refundReference ?? 'No refund recorded'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Associated transaction</dt>
              <dd className="mt-1 break-all text-sm text-slate-800">{payment.transactionId}</dd>
            </div>
          </dl>
          <p className="mt-3 text-xs leading-5 text-slate-500">
            Refund requests on this page are demonstrations only. No payment or refund is processed.
          </p>
        </section>
      </div>

      {payment.paymentStatus === 'Paid' && payment.refundAmount === 0 && refundStatus !== 'Request submitted' && (
        <div className="mt-5 flex justify-end border-t border-slate-100 pt-4">
          <button
            className="inline-flex items-center gap-2 rounded-lg border border-blue-200 px-3.5 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600"
            onClick={onRequestRefund}
            type="button"
          >
            <RotateCcw aria-hidden="true" size={15} />
            Request demo refund review
          </button>
        </div>
      )}
    </DialogFrame>
  )
}

function RefundRequestDialog({
  payment,
  onClose,
  onConfirm,
}: {
  payment: AdminPaymentRecord
  onClose: () => void
  onConfirm: () => void
}) {
  return (
    <DialogFrame labelledBy="refund-request-title" onClose={onClose}>
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-50 text-amber-600">
        <RotateCcw aria-hidden="true" size={20} />
      </div>
      <h2 className="mt-4 text-lg font-semibold text-slate-900" id="refund-request-title">
        Submit a demo refund request?
      </h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        This records a local review request for up to <span className="font-semibold">{formatCurrency(payment.amount)}</span>
        {' '}against transaction <span className="font-semibold">{payment.transactionId}</span>. It does not process a
        payment or issue a refund, and it will not change the recorded totals.
      </p>
      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button
          className="rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600"
          onClick={onClose}
          type="button"
        >
          Keep transaction
        </button>
        <button
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          onClick={onConfirm}
          type="button"
        >
          <RotateCcw aria-hidden="true" size={16} />
          Submit demo request
        </button>
      </div>
    </DialogFrame>
  )
}

function escapeCsv(value: string | number): string {
  return `"${String(value).replace(/"/g, '""')}"`
}

function Payments() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<PaymentStatusFilter>('All')
  const [methodFilter, setMethodFilter] = useState<PaymentMethodFilter>('All')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [pageSize, setPageSize] = useState(5)
  const [currentPage, setCurrentPage] = useState(1)
  const [requestedRefundIds, setRequestedRefundIds] = useState<string[]>([])
  const [activeDialog, setActiveDialog] = useState<ActiveDialog>(null)
  const [actionNotice, setActionNotice] = useState('')

  const filteredPayments = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()

    return adminPaymentRecords.filter((payment) => {
      const booking = getBooking(payment)
      const customer = getCustomer(payment)
      const property = getProperty(payment)
      const matchesSearch = !query || [
        payment.transactionId,
        booking?.bookingReference ?? '',
        customer?.name ?? '',
        property?.data.basic.name ?? '',
      ].some((value) => value.toLocaleLowerCase().includes(query))
      const matchesStatus = statusFilter === 'All' || payment.paymentStatus === statusFilter
      const matchesMethod = methodFilter === 'All' || payment.paymentMethod === methodFilter
      const paymentDate = getIndiaDateKey(payment.paymentDate)
      const matchesStartDate = !dateFrom || paymentDate >= dateFrom
      const matchesEndDate = !dateTo || paymentDate <= dateTo

      return matchesSearch
        && matchesStatus
        && matchesMethod
        && matchesStartDate
        && matchesEndDate
    })
  }, [dateFrom, dateTo, methodFilter, search, statusFilter])

  const totalTransactions = adminPaymentRecords.length
  const successfulCount = adminPaymentRecords.filter(isSuccessfulCharge).length
  const pendingCount = adminPaymentRecords.filter((payment) => payment.paymentStatus === 'Pending').length
  const failedCount = adminPaymentRecords.filter((payment) => payment.paymentStatus === 'Failed').length
  const totalCollected = adminPaymentRecords.reduce(
    (total, payment) => total + (isSuccessfulCharge(payment) ? payment.amount : 0),
    0,
  )
  const totalRefunded = adminPaymentRecords.reduce((total, payment) => total + payment.refundAmount, 0)
  const refundedTransactions = adminPaymentRecords.filter((payment) => payment.refundAmount > 0).length
  const totalPages = Math.max(1, Math.ceil(filteredPayments.length / pageSize))
  const pageStartIndex = (currentPage - 1) * pageSize
  const visiblePayments = filteredPayments.slice(pageStartIndex, pageStartIndex + pageSize)
  const firstVisibleRecord = filteredPayments.length === 0 ? 0 : pageStartIndex + 1
  const lastVisibleRecord = Math.min(pageStartIndex + pageSize, filteredPayments.length)
  const hasFilters = Boolean(
    search || statusFilter !== 'All' || methodFilter !== 'All' || dateFrom || dateTo,
  )

  useEffect(() => {
    if (!activeDialog) {
      return
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setActiveDialog(null)
      }
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [activeDialog])

  function resetPage() {
    setCurrentPage(1)
  }

  function clearFilters() {
    setSearch('')
    setStatusFilter('All')
    setMethodFilter('All')
    setDateFrom('')
    setDateTo('')
    resetPage()
  }

  function updateStatusFilter(value: string) {
    const nextFilter = paymentStatusFilters.find((filter) => filter === value)
    if (nextFilter) {
      setStatusFilter(nextFilter)
      resetPage()
    }
  }

  function updateMethodFilter(value: string) {
    const nextFilter = paymentMethodFilters.find((filter) => filter === value)
    if (nextFilter) {
      setMethodFilter(nextFilter)
      resetPage()
    }
  }

  function requestRefund(payment: AdminPaymentRecord) {
    if (
      payment.paymentStatus !== 'Paid'
      || payment.refundAmount > 0
      || requestedRefundIds.includes(payment.transactionId)
    ) {
      return
    }

    setRequestedRefundIds((currentIds) => (
      currentIds.includes(payment.transactionId)
        ? currentIds
        : [...currentIds, payment.transactionId]
    ))
    setActionNotice(
      `A demonstration refund review request was recorded for ${payment.transactionId}. No refund was processed.`,
    )
    setActiveDialog(null)
  }

  function exportCsv() {
    const headers = [
      'Transaction ID',
      'Booking Reference',
      'Customer Name',
      'Parking Property',
      'Payment Amount (INR)',
      'Payment Method',
      'Payment Date (Asia/Kolkata)',
      'Payment Status',
      'Refund Amount (INR)',
      'Refund Status',
    ]
    const rows = filteredPayments.map((payment) => [
      payment.transactionId,
      getBooking(payment)?.bookingReference ?? '',
      getCustomer(payment)?.name ?? '',
      getProperty(payment)?.data.basic.name ?? '',
      payment.amount,
      payment.paymentMethod,
      payment.paymentDate,
      payment.paymentStatus,
      payment.refundAmount,
      getRefundStatus(payment, requestedRefundIds),
    ])
    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCsv).join(','))
      .join('\r\n')
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `parkease-payments-${getIndiaDateKey(new Date())}.csv`
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 0)
  }

  const columns: DataTableColumn<AdminPaymentRecord>[] = [
    {
      key: 'transactionId',
      header: 'Transaction ID',
      render: (payment) => (
        <span className="whitespace-nowrap font-semibold text-slate-800">{payment.transactionId}</span>
      ),
    },
    {
      key: 'bookingReference',
      header: 'Booking Reference',
      render: (payment) => (
        <span className="whitespace-nowrap">{getBooking(payment)?.bookingReference ?? 'Unavailable'}</span>
      ),
    },
    {
      key: 'customer',
      header: 'Customer Name',
      render: (payment) => (
        <span className="whitespace-nowrap font-medium text-slate-700">
          {getCustomer(payment)?.name ?? 'Customer unavailable'}
        </span>
      ),
    },
    {
      key: 'property',
      header: 'Parking Property',
      render: (payment) => (
        <span className="block max-w-48 truncate" title={getProperty(payment)?.data.basic.name}>
          {getProperty(payment)?.data.basic.name ?? 'Property unavailable'}
        </span>
      ),
    },
    {
      key: 'amount',
      header: 'Payment Amount',
      headerClassName: 'text-right',
      cellClassName: 'whitespace-nowrap text-right font-semibold text-slate-800',
      render: (payment) => formatCurrency(payment.amount),
    },
    {
      key: 'method',
      header: 'Payment Method',
      render: (payment) => <span className="whitespace-nowrap">{payment.paymentMethod}</span>,
    },
    {
      key: 'paymentDate',
      header: 'Payment Date',
      render: (payment) => (
        <span className="whitespace-nowrap">
          {formatDate(payment.paymentDate, { day: '2-digit', month: 'short', year: 'numeric' })}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Payment Status',
      render: (payment) => <PaymentStatusBadge status={payment.paymentStatus} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      headerClassName: 'text-right',
      cellClassName: 'text-right',
      render: (payment) => {
        const canRequestRefund = payment.paymentStatus === 'Paid'
          && payment.refundAmount === 0
          && !requestedRefundIds.includes(payment.transactionId)

        return (
          <div className="flex items-center justify-end gap-1">
            <button
              aria-label={`View transaction ${payment.transactionId} details`}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 font-semibold text-blue-600 transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600"
              onClick={() => setActiveDialog({ kind: 'details', payment })}
              type="button"
            >
              <Eye aria-hidden="true" size={14} />
              View
            </button>
            {canRequestRefund && (
              <button
                aria-label={`Request demo refund for ${payment.transactionId}`}
                className="whitespace-nowrap rounded-lg px-2 py-1.5 font-semibold text-slate-600 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600"
                onClick={() => setActiveDialog({ kind: 'refund', payment })}
                type="button"
              >
                Request review
              </button>
            )}
          </div>
        )
      },
    },
  ]

  const summaryCards = [
    {
      title: 'Total Transactions',
      value: totalTransactions.toLocaleString('en-IN'),
      description: 'Linked Admin payment records',
      icon: CircleDollarSign,
      tone: 'blue' as const,
    },
    {
      title: 'Successful Payments',
      value: successfulCount.toLocaleString('en-IN'),
      description: 'Captured, including later refunds',
      icon: CheckCircle2,
      tone: 'green' as const,
    },
    {
      title: 'Pending Payments',
      value: pendingCount.toLocaleString('en-IN'),
      description: 'Not included in collected total',
      icon: Clock3,
      tone: 'orange' as const,
    },
    {
      title: 'Failed Payments',
      value: failedCount.toLocaleString('en-IN'),
      description: 'Not included in collected total',
      icon: XCircle,
      tone: 'purple' as const,
    },
    {
      title: 'Total Collected',
      value: formatCurrency(totalCollected),
      description: 'Gross successful charges before refunds',
      icon: IndianRupee,
      tone: 'emerald' as const,
    },
    {
      title: 'Total Refunded',
      value: formatCurrency(totalRefunded),
      description: 'Tracked separately; not deducted above',
      icon: RotateCcw,
      tone: 'indigo' as const,
    },
  ]

  const dialogPayment = activeDialog?.payment
  const currentRefundStatus = dialogPayment
    ? getRefundStatus(dialogPayment, requestedRefundIds)
    : null

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-6">
      <section className="min-w-0">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-700">
          <CreditCard aria-hidden="true" size={13} />
          Demonstration data
        </span>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#0F172A] sm:text-[28px]">
          Payments Management
        </h2>
        <p className="mt-1.5 text-sm leading-6 text-[#64748B]">
          Monitor payment transactions and refund records. No real payments or refunds are processed here.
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
            aria-label="Dismiss refund request notification"
            className="shrink-0 rounded p-1 text-emerald-800 hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-emerald-700"
            onClick={() => setActionNotice('')}
            type="button"
          >
            <X aria-hidden="true" size={16} />
          </button>
        </div>
      )}

      <section
        aria-label="Payment summary"
        className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6"
      >
        {summaryCards.map((card) => (
          <StatCard
            description={card.description}
            icon={card.icon}
            key={card.title}
            title={card.title}
            tone={card.tone}
            value={card.value}
          />
        ))}
      </section>

      <section aria-label="Refund monitoring" className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="flex items-center gap-2 text-base font-semibold text-[#0F172A]">
              <RotateCcw aria-hidden="true" className="text-blue-600" size={18} />
              Refund monitoring
            </h3>
            <p className="mt-1 text-xs leading-5 text-[#64748B]">
              Recorded refunds are separate from gross collected payments. Requests below are local demonstrations only.
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
            {refundedTransactions.toLocaleString('en-IN')} recorded refund{refundedTransactions === 1 ? '' : 's'}
          </span>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
            <p className="text-xs text-slate-500">Refund amount recorded</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">{formatCurrency(totalRefunded)}</p>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
            <p className="text-xs text-slate-500">Demo review requests</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">
              {requestedRefundIds.length.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
            <p className="text-xs text-slate-500">Action scope</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">Local request only</p>
          </div>
        </div>
      </section>

      <section className="min-w-0 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-[#0F172A]">Payment Transactions</h3>
            <p className="mt-1 text-xs text-[#64748B]">
              Search and combine transaction, status, method, and payment-date filters.
            </p>
          </div>
          <button
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-blue-600"
            disabled={filteredPayments.length === 0}
            onClick={exportCsv}
            type="button"
          >
            <Download aria-hidden="true" size={16} />
            Export filtered CSV
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(220px,1.5fr)_repeat(4,minmax(140px,1fr))_auto]">
          <label className="relative min-w-0">
            <span className="sr-only">Search payments</span>
            <Search
              aria-hidden="true"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={16}
            />
            <input
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              onChange={(event) => {
                setSearch(event.currentTarget.value)
                resetPage()
              }}
              placeholder="Transaction, booking, customer, property..."
              type="search"
              value={search}
            />
          </label>

          <label>
            <span className="sr-only">Filter by payment status</span>
            <select
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              onChange={(event) => updateStatusFilter(event.currentTarget.value)}
              value={statusFilter}
            >
              {paymentStatusFilters.map((filter) => (
                <option key={filter} value={filter}>
                  {filter === 'All' ? 'All payment statuses' : filter}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="sr-only">Filter by payment method</span>
            <select
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              onChange={(event) => updateMethodFilter(event.currentTarget.value)}
              value={methodFilter}
            >
              {paymentMethodFilters.map((filter) => (
                <option key={filter} value={filter}>
                  {filter === 'All' ? 'All payment methods' : filter}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="sr-only">Payments from date</span>
            <input
              aria-label="Payments from date"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              onChange={(event) => {
                setDateFrom(event.currentTarget.value)
                resetPage()
              }}
              type="date"
              value={dateFrom}
            />
          </label>

          <label>
            <span className="sr-only">Payments through date</span>
            <input
              aria-label="Payments through date"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              onChange={(event) => {
                setDateTo(event.currentTarget.value)
                resetPage()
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
          Date range filters use payment dates in Asia/Kolkata. CSV export includes all matching records.
        </p>

        <div className="mt-5">
          <DataTable
            caption="Admin payment transaction records"
            columns={columns}
            emptyMessage="No payment transactions match your search and filters. Try changing or clearing the filters."
            getRowKey={(payment) => payment.transactionId}
            rows={visiblePayments}
          />
        </div>

        <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-xs text-slate-500">
              Showing {firstVisibleRecord}–{lastVisibleRecord} of {filteredPayments.length} transactions
            </p>
            <label className="flex items-center gap-2 text-xs text-slate-500">
              Rows
              <select
                aria-label="Transactions per page"
                className="h-8 rounded-md border border-slate-200 bg-white px-2 text-xs text-slate-700 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
                onChange={(event) => {
                  setPageSize(Number(event.currentTarget.value))
                  resetPage()
                }}
                value={pageSize}
              >
                {pageSizeOptions.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </label>
          </div>
          <div aria-label="Payments pagination" className="flex items-center gap-2">
            <button
              aria-label="Previous payment page"
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              type="button"
            >
              Previous
            </button>
            <span className="min-w-20 text-center text-xs text-slate-500">
              Page {currentPage} of {totalPages}
            </span>
            <button
              aria-label="Next payment page"
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
              type="button"
            >
              Next
            </button>
          </div>
        </div>
      </section>

      {activeDialog?.kind === 'details' && currentRefundStatus && (
        <PaymentDetailsDialog
          onClose={() => setActiveDialog(null)}
          onRequestRefund={() => setActiveDialog({ kind: 'refund', payment: activeDialog.payment })}
          payment={activeDialog.payment}
          refundStatus={currentRefundStatus}
        />
      )}
      {activeDialog?.kind === 'refund' && (
        <RefundRequestDialog
          onClose={() => setActiveDialog(null)}
          onConfirm={() => requestRefund(activeDialog.payment)}
          payment={activeDialog.payment}
        />
      )}
    </div>
  )
}

export default Payments
