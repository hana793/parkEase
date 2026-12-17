import { useMemo, useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  Building2,
  CalendarCheck2,
  CircleDollarSign,
  Download,
  IndianRupee,
  Percent,
  RotateCcw,
  Search,
  UserRoundCog,
  Users,
  Wallet,
} from 'lucide-react'
import type { DataTableColumn } from '../../components/common/DataTable'
import DataTable from '../../components/common/DataTable'
import Pagination from '../../components/common/Pagination'
import StatusBadge from '../../components/common/StatusBadge'
import StatCard from '../../components/common/StatCard'
import {
  ADMIN_ANALYTICS_ASSUMPTIONS,
  ADMIN_ANALYTICS_DATASET_NAME,
  adminAnalyticsRecords,
} from '../../data/adminAnalyticsMockData'
import type { AdminAnalyticsRecord } from '../../data/adminAnalyticsMockData'
import type { AdminBookingStatus, AdminPaymentStatus } from '../../types/admin.types'
import { formatCompactCurrency, formatCurrency } from '../../utils/formatCurrency'
import { downloadCsv } from '../../utils/downloadCsv'
import { formatDate, getIndiaDateKey } from '../../utils/formatDate'

type BookingStatusFilter = 'All' | AdminBookingStatus
type PaymentStatusFilter = 'All' | AdminPaymentStatus
type RefundType = 'None' | 'Partial' | 'Full'

interface AnalyticsRow extends AdminAnalyticsRecord {
  commissionableRevenue: number
  platformCommission: number
  estimatedOwnerPayout: number
  refundType: RefundType
}

interface TrendPoint {
  date: string
  label: string
  bookingCount: number
  grossBookingValue: number
  collectedRevenue: number
  platformCommission: number
  refundAmount: number
  estimatedOwnerPayout: number
}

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
const bookingStatuses: AdminBookingStatus[] = [
  'Confirmed',
  'Checked In',
  'Completed',
  'Cancelled',
]
const bookingStatusColors: Record<AdminBookingStatus, string> = {
  Confirmed: '#2563EB',
  'Checked In': '#8B5CF6',
  Completed: '#10B981',
  Cancelled: '#EF4444',
}
const bookingStatusStyles: Record<AdminBookingStatus, string> = {
  Confirmed: 'bg-blue-50 text-blue-700 ring-blue-600/10',
  'Checked In': 'bg-violet-50 text-violet-700 ring-violet-600/10',
  Completed: 'bg-emerald-50 text-emerald-700 ring-emerald-600/10',
  Cancelled: 'bg-red-50 text-red-700 ring-red-600/10',
}
const paymentStatusStyles: Record<AdminPaymentStatus, string> = {
  Paid: 'bg-emerald-50 text-emerald-700 ring-emerald-600/10',
  Pending: 'bg-amber-50 text-amber-700 ring-amber-600/10',
  Failed: 'bg-red-50 text-red-700 ring-red-600/10',
  Refunded: 'bg-slate-100 text-slate-600 ring-slate-500/10',
}
const chartTooltipStyle = {
  border: '1px solid #E2E8F0',
  borderRadius: '10px',
  boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
  fontSize: '12px',
}

function calculateAnalyticsRow(record: AdminAnalyticsRecord): AnalyticsRow {
  const commissionableRevenue = Math.max(0, record.collectedRevenue - record.refundAmount)
  const platformCommission = commissionableRevenue * ADMIN_ANALYTICS_ASSUMPTIONS.commissionRate
  const estimatedOwnerPayout = record.collectedRevenue - record.refundAmount - platformCommission
  const refundType: RefundType = record.refundAmount === 0
    ? 'None'
    : record.refundAmount >= record.collectedRevenue
      ? 'Full'
      : 'Partial'

  return {
    ...record,
    commissionableRevenue,
    platformCommission,
    estimatedOwnerPayout,
    refundType,
  }
}

function formatBookingDate(date: string): string {
  return formatDate(date, { day: '2-digit', month: 'short', year: 'numeric' })
}

function Reports() {
  const [search, setSearch] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [bookingStatus, setBookingStatus] = useState<BookingStatusFilter>('All')
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatusFilter>('All')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)
  const isDateRangeValid = !dateFrom || !dateTo || dateFrom <= dateTo

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('en-IN')

    return adminAnalyticsRecords.filter((record) => {
      if (!isDateRangeValid) {
        return false
      }

      const bookingDate = getIndiaDateKey(record.bookingDate)
      const matchesDateFrom = !dateFrom || bookingDate >= dateFrom
      const matchesDateTo = !dateTo || bookingDate <= dateTo
      const matchesBookingStatus = bookingStatus === 'All' || record.bookingStatus === bookingStatus
      const matchesPaymentStatus = paymentStatus === 'All' || record.paymentStatus === paymentStatus
      const matchesSearch = [
        record.bookingReference,
        record.customerId,
        record.customerName,
        record.ownerId,
        record.ownerName,
        record.propertyId,
        record.propertyName,
      ].some((value) => value.toLocaleLowerCase('en-IN').includes(query))

      return matchesDateFrom
        && matchesDateTo
        && matchesBookingStatus
        && matchesPaymentStatus
        && matchesSearch
    })
  }, [bookingStatus, dateFrom, dateTo, isDateRangeValid, paymentStatus, search])

  const analyticsRows = useMemo(
    () => filteredRecords.map(calculateAnalyticsRow),
    [filteredRecords],
  )
  const totalPages = Math.max(1, Math.ceil(analyticsRows.length / pageSize))
  const safeCurrentPage = Math.min(currentPage, totalPages)
  const visibleAnalyticsRows = analyticsRows.slice(
    (safeCurrentPage - 1) * pageSize,
    safeCurrentPage * pageSize,
  )

  const summary = useMemo(() => {
    const totals = analyticsRows.reduce(
      (current, row) => ({
        grossBookingValue: current.grossBookingValue + row.grossBookingValue,
        collectedRevenue: current.collectedRevenue + row.collectedRevenue,
        platformCommission: current.platformCommission + row.platformCommission,
        refundAmount: current.refundAmount + row.refundAmount,
        estimatedOwnerPayout: current.estimatedOwnerPayout + row.estimatedOwnerPayout,
      }),
      {
        grossBookingValue: 0,
        collectedRevenue: 0,
        platformCommission: 0,
        refundAmount: 0,
        estimatedOwnerPayout: 0,
      },
    )

    return {
      ...totals,
      totalBookings: analyticsRows.length,
      totalCustomers: new Set(analyticsRows.map((row) => row.customerId)).size,
      totalOwners: new Set(analyticsRows.map((row) => row.ownerId)).size,
      totalProperties: new Set(analyticsRows.map((row) => row.propertyId)).size,
    }
  }, [analyticsRows])

  const trendData = useMemo(() => {
    const points = new Map<string, TrendPoint>()

    for (const row of analyticsRows) {
      const date = getIndiaDateKey(row.bookingDate)
      const point = points.get(date) ?? {
        date,
        label: formatDate(`${date}T12:00:00+05:30`, { day: 'numeric', month: 'short' }),
        bookingCount: 0,
        grossBookingValue: 0,
        collectedRevenue: 0,
        platformCommission: 0,
        refundAmount: 0,
        estimatedOwnerPayout: 0,
      }

      point.bookingCount += 1
      point.grossBookingValue += row.grossBookingValue
      point.collectedRevenue += row.collectedRevenue
      point.platformCommission += row.platformCommission
      point.refundAmount += row.refundAmount
      point.estimatedOwnerPayout += row.estimatedOwnerPayout
      points.set(date, point)
    }

    return [...points.values()].sort((left, right) => left.date.localeCompare(right.date))
  }, [analyticsRows])

  const bookingStatusData = useMemo(
    () => bookingStatuses.map((status) => ({
      status,
      count: analyticsRows.filter((row) => row.bookingStatus === status).length,
      color: bookingStatusColors[status],
    })),
    [analyticsRows],
  )

  const refundStatistics = useMemo(() => {
    const refundedRows = analyticsRows.filter((row) => row.refundAmount > 0)

    return {
      refundedBookingCount: refundedRows.length,
      partialRefundCount: refundedRows.filter((row) => row.refundType === 'Partial').length,
      fullRefundCount: refundedRows.filter((row) => row.refundType === 'Full').length,
    }
  }, [analyticsRows])

  const hasFilters = Boolean(
    search || dateFrom || dateTo || bookingStatus !== 'All' || paymentStatus !== 'All',
  )

  function clearFilters() {
    setSearch('')
    setDateFrom('')
    setDateTo('')
    setBookingStatus('All')
    setPaymentStatus('All')
    setCurrentPage(1)
  }

  function exportCsv() {
    const headers = [
      'Record Type',
      'Metric',
      'Value',
      'Booking Reference',
      'Booking Date (Asia/Kolkata)',
      'Booking Status',
      'Payment Status',
      'Customer ID',
      'Customer Name',
      'Owner ID',
      'Owner Name',
      'Property ID',
      'Property Name',
      'Gross Booking Value (INR)',
      'Collected Revenue (INR)',
      'Illustrative Platform Commission (INR)',
      'Refund Amount (INR)',
      'Refund Type',
      'Estimated Owner Payout (INR)',
    ]
    const summaryRows = [
      ['Dataset', ADMIN_ANALYTICS_DATASET_NAME],
      ['Booking date filter (Asia/Kolkata)', `${dateFrom || 'All'} to ${dateTo || 'All'}`],
      ['Booking status filter', bookingStatus],
      ['Payment status filter', paymentStatus],
      ['Search', search.trim() || 'None'],
      ['Total Bookings', summary.totalBookings],
      ['Total Customers', summary.totalCustomers],
      ['Total Parking Owners', summary.totalOwners],
      ['Total Properties', summary.totalProperties],
      ['Gross Booking Value (INR)', summary.grossBookingValue],
      ['Collected Revenue (INR)', summary.collectedRevenue],
      ['Illustrative Platform Commission (INR)', summary.platformCommission],
      ['Refund Amount (INR)', summary.refundAmount],
      ['Estimated Owner Payout (INR)', summary.estimatedOwnerPayout],
    ]
    const csvRows = [
      headers,
      ...summaryRows.map(([metric, value]) => [
        'Summary',
        String(metric),
        String(value),
        ...Array<string>(headers.length - 3).fill(''),
      ]),
      ...analyticsRows.map((row) => [
        'Booking',
        '',
        '',
        row.bookingReference,
        row.bookingDate,
        row.bookingStatus,
        row.paymentStatus,
        row.customerId,
        row.customerName,
        row.ownerId,
        row.ownerName,
        row.propertyId,
        row.propertyName,
        row.grossBookingValue,
        row.collectedRevenue,
        row.platformCommission,
        row.refundAmount,
        row.refundType,
        row.estimatedOwnerPayout,
      ]),
    ]
    downloadCsv(`parkease-admin-analytics-${getIndiaDateKey(new Date())}.csv`, csvRows)
  }

  const columns: DataTableColumn<AnalyticsRow>[] = [
    {
      key: 'bookingReference',
      header: 'Booking Reference',
      render: (row) => <span className="whitespace-nowrap font-semibold text-slate-800">{row.bookingReference}</span>,
    },
    {
      key: 'bookingDate',
      header: 'Booking Date',
      render: (row) => <span className="whitespace-nowrap">{formatBookingDate(row.bookingDate)}</span>,
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (row) => (
        <div>
          <p className="whitespace-nowrap font-medium text-slate-700">{row.customerName}</p>
          <p className="text-[10px] text-slate-400">{row.customerId}</p>
        </div>
      ),
    },
    {
      key: 'owner',
      header: 'Owner',
      render: (row) => (
        <div>
          <p className="whitespace-nowrap font-medium text-slate-700">{row.ownerName}</p>
          <p className="text-[10px] text-slate-400">{row.ownerId}</p>
        </div>
      ),
    },
    {
      key: 'property',
      header: 'Property',
      render: (row) => <span className="whitespace-nowrap">{row.propertyName}</span>,
    },
    {
      key: 'bookingStatus',
      header: 'Booking Status',
      render: (row) => (
        <StatusBadge className={bookingStatusStyles[row.bookingStatus]}>
          {row.bookingStatus}
        </StatusBadge>
      ),
    },
    {
      key: 'paymentStatus',
      header: 'Payment Status',
      render: (row) => (
        <StatusBadge className={paymentStatusStyles[row.paymentStatus]}>
          {row.paymentStatus}
        </StatusBadge>
      ),
    },
    {
      key: 'grossBookingValue',
      header: 'Gross Booking Value',
      headerClassName: 'text-right',
      cellClassName: 'whitespace-nowrap text-right',
      render: (row) => formatCurrency(row.grossBookingValue),
    },
    {
      key: 'collectedRevenue',
      header: 'Collected Revenue',
      headerClassName: 'text-right',
      cellClassName: 'whitespace-nowrap text-right',
      render: (row) => formatCurrency(row.collectedRevenue),
    },
    {
      key: 'platformCommission',
      header: 'Illustrative Commission',
      headerClassName: 'text-right',
      cellClassName: 'whitespace-nowrap text-right',
      render: (row) => formatCurrency(row.platformCommission),
    },
    {
      key: 'refundAmount',
      header: 'Refund',
      headerClassName: 'text-right',
      cellClassName: 'whitespace-nowrap text-right',
      render: (row) => (
        <span className={row.refundAmount > 0 ? 'font-medium text-rose-700' : ''}>
          {formatCurrency(row.refundAmount)} · {row.refundType}
        </span>
      ),
    },
    {
      key: 'estimatedOwnerPayout',
      header: 'Estimated Owner Payout',
      headerClassName: 'text-right',
      cellClassName: 'whitespace-nowrap text-right font-medium text-slate-800',
      render: (row) => formatCurrency(row.estimatedOwnerPayout),
    },
  ]

  const summaryCards = [
    {
      title: 'Total Bookings',
      value: summary.totalBookings.toLocaleString('en-IN'),
      description: 'Filtered fictional booking records',
      icon: CalendarCheck2,
      tone: 'blue' as const,
    },
    {
      title: 'Total Customers',
      value: summary.totalCustomers.toLocaleString('en-IN'),
      description: 'Unique customers in filtered records',
      icon: Users,
      tone: 'indigo' as const,
    },
    {
      title: 'Total Parking Owners',
      value: summary.totalOwners.toLocaleString('en-IN'),
      description: 'Unique owners in filtered records',
      icon: UserRoundCog,
      tone: 'purple' as const,
    },
    {
      title: 'Total Properties',
      value: summary.totalProperties.toLocaleString('en-IN'),
      description: 'Unique properties in filtered records',
      icon: Building2,
      tone: 'green' as const,
    },
    {
      title: 'Gross Booking Value',
      value: formatCurrency(summary.grossBookingValue),
      description: 'Before refunds; all booking statuses',
      icon: CircleDollarSign,
      tone: 'blue' as const,
    },
    {
      title: 'Collected Revenue',
      value: formatCurrency(summary.collectedRevenue),
      description: 'Explicit mock values; before refunds',
      icon: IndianRupee,
      tone: 'emerald' as const,
    },
    {
      title: 'Platform Commission',
      value: formatCurrency(summary.platformCommission),
      description: 'Provisional 10% after recorded refunds',
      icon: Percent,
      tone: 'indigo' as const,
    },
    {
      title: 'Refund Amount',
      value: formatCurrency(summary.refundAmount),
      description: 'Recorded once; tracked separately',
      icon: RotateCcw,
      tone: 'orange' as const,
    },
    {
      title: 'Estimated Owner Payout',
      value: formatCurrency(summary.estimatedOwnerPayout),
      description: 'Illustrative estimate; no payout processed',
      icon: Wallet,
      tone: 'emerald' as const,
    },
  ]

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-6">
      <section className="min-w-0">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-blue-100 bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-700">
            Demonstration analytics
          </span>
          <span className="text-xs text-slate-500">
            {adminAnalyticsRecords.length} fictional booking records · 1–16 Dec 2026
          </span>
        </div>
        <h2 className="text-2xl font-semibold tracking-tight text-[#0F172A] sm:text-[28px]">
          Reports &amp; Analytics
        </h2>
        <p className="mt-1.5 text-sm leading-6 text-[#64748B]">
          Operational and provisional financial views calculated only from the Admin demonstration dataset.
        </p>
      </section>

      <aside
        aria-label="Demonstration analytics and financial assumptions"
        className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950"
      >
        <p className="font-semibold">Fictional demonstration data only — not actual platform reporting.</p>
        <p className="mt-1">
          Financial calculations are provisional examples, not confirmed business rules. Statuses do not determine
          collected revenue; collection amounts are explicit dataset values.
        </p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-5 text-amber-900">
          <li>{ADMIN_ANALYTICS_ASSUMPTIONS.grossBookingValue}</li>
          <li>{ADMIN_ANALYTICS_ASSUMPTIONS.collectedRevenue}</li>
          <li>{ADMIN_ANALYTICS_ASSUMPTIONS.commission}</li>
          <li>{ADMIN_ANALYTICS_ASSUMPTIONS.ownerPayout}</li>
          <li>{ADMIN_ANALYTICS_ASSUMPTIONS.dateBasis}</li>
        </ul>
        <p className="mt-2 text-xs font-medium">
          Confirm the official revenue, commission, refund, and payout rules with Person 2 before treating any figure as authoritative.
        </p>
      </aside>

      <section
        aria-label="Reports filters"
        className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-sm sm:p-5"
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <label className="relative block min-w-0 xl:col-span-1">
            <span className="mb-1.5 block text-xs font-medium text-slate-600">Search booking records</span>
            <Search aria-hidden="true" className="absolute left-3 top-[34px] text-slate-400" size={16} />
            <input
              aria-label="Search booking records"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              onChange={(event) => {
                setSearch(event.target.value)
                setCurrentPage(1)
              }}
              placeholder="Reference, customer, owner..."
              type="search"
              value={search}
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-600">Booking date from</span>
            <input
              aria-label="Booking date from"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              onChange={(event) => {
                setDateFrom(event.target.value)
                setCurrentPage(1)
              }}
              type="date"
              value={dateFrom}
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-600">Booking date through</span>
            <input
              aria-label="Booking date through"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              onChange={(event) => {
                setDateTo(event.target.value)
                setCurrentPage(1)
              }}
              type="date"
              value={dateTo}
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-600">Booking status</span>
            <select
              aria-label="Filter by booking status"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              onChange={(event) => {
                setBookingStatus(event.target.value as BookingStatusFilter)
                setCurrentPage(1)
              }}
              value={bookingStatus}
            >
              {bookingStatusFilters.map((status) => (
                <option key={status} value={status}>{status === 'All' ? 'All booking statuses' : status}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-600">Payment status</span>
            <select
              aria-label="Filter by payment status"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              onChange={(event) => {
                setPaymentStatus(event.target.value as PaymentStatusFilter)
                setCurrentPage(1)
              }}
              value={paymentStatus}
            >
              {paymentStatusFilters.map((status) => (
                <option key={status} value={status}>{status === 'All' ? 'All payment statuses' : status}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            Date filter basis: booking creation date in Asia/Kolkata. Refund timestamps are not present in the mock data.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {hasFilters && (
              <button
                className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
                onClick={clearFilters}
                type="button"
              >
                Clear filters
              </button>
            )}
            <button
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-blue-600"
              disabled={analyticsRows.length === 0}
              onClick={exportCsv}
              type="button"
            >
              <Download aria-hidden="true" size={15} />
              Export filtered CSV
            </button>
          </div>
        </div>
        {!isDateRangeValid && (
          <p className="mt-2 text-xs font-medium text-red-600" role="alert">
            The start date must be on or before the end date.
          </p>
        )}
      </section>

      <section
        aria-label="Demonstration analytics summary"
        className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5"
      >
        {summaryCards.map((card) => <StatCard key={card.title} {...card} />)}
      </section>

      <section
        aria-label="Booking trends and booking status distribution"
        className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.8fr)]"
      >
        <div className="min-w-0 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-[#0F172A]">Booking Trends</h3>
            <p className="mt-1 text-xs leading-5 text-[#64748B]">
              Number of bookings by booking creation date · Asia/Kolkata
            </p>
          </div>
          <div className="h-[260px] w-full min-w-0">
            <ResponsiveContainer height="100%" minWidth={0} width="100%">
              <BarChart data={trendData} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
                <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 5" vertical={false} />
                <XAxis axisLine={false} dataKey="label" tick={{ fill: '#94A3B8', fontSize: 11 }} tickLine={false} tickMargin={10} />
                <YAxis allowDecimals={false} axisLine={false} tick={{ fill: '#94A3B8', fontSize: 11 }} tickLine={false} tickMargin={8} width={38} />
                <Tooltip contentStyle={chartTooltipStyle} cursor={{ fill: '#F8FAFC' }} />
                <Bar dataKey="bookingCount" fill="#2563EB" name="Bookings" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="min-w-0 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-[#0F172A]">Booking Status Distribution</h3>
            <p className="mt-1 text-xs leading-5 text-[#64748B]">
              Filtered demonstration booking records
            </p>
          </div>
          {analyticsRows.length === 0 ? (
            <div className="flex h-[260px] items-center justify-center text-sm text-slate-500">
              No booking records match the selected filters.
            </div>
          ) : (
            <div className="h-[260px] w-full min-w-0">
              <ResponsiveContainer height="100%" minWidth={0} width="100%">
                <PieChart>
                  <Pie data={bookingStatusData} dataKey="count" nameKey="status" outerRadius="76%" paddingAngle={2}>
                    {bookingStatusData.map((entry) => <Cell fill={entry.color} key={entry.status} />)}
                  </Pie>
                  <Tooltip contentStyle={chartTooltipStyle} />
                  <Legend align="center" iconType="circle" verticalAlign="bottom" wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </section>

      <section className="min-w-0 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-4">
          <h3 className="text-base font-semibold text-[#0F172A]">Financial Trends</h3>
          <p className="mt-1 text-xs leading-5 text-[#64748B]">
            Provisional amounts grouped by booking creation date, not payment or payout date
          </p>
        </div>
        {analyticsRows.length === 0 ? (
          <div className="flex h-[280px] items-center justify-center text-sm text-slate-500">
            No financial records match the selected filters.
          </div>
        ) : (
          <div className="h-[280px] w-full min-w-0">
            <ResponsiveContainer height="100%" minWidth={0} width="100%">
              <LineChart data={trendData} margin={{ top: 8, right: 10, bottom: 0, left: 8 }}>
                <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 5" vertical={false} />
                <XAxis axisLine={false} dataKey="label" tick={{ fill: '#94A3B8', fontSize: 11 }} tickLine={false} tickMargin={10} />
                <YAxis axisLine={false} tick={{ fill: '#94A3B8', fontSize: 10 }} tickFormatter={(value: number) => formatCompactCurrency(value)} tickLine={false} tickMargin={8} width={65} />
                <Tooltip
                  contentStyle={chartTooltipStyle}
                  formatter={(value) => formatCurrency(Number(value))}
                  labelStyle={{ color: '#0F172A', fontWeight: 600, marginBottom: 4 }}
                />
                <Legend align="left" iconType="circle" verticalAlign="bottom" wrapperStyle={{ fontSize: '11px', paddingTop: '12px' }} />
                <Line dataKey="grossBookingValue" dot={false} name="Gross booking value" stroke="#2563EB" strokeWidth={2} type="monotone" />
                <Line dataKey="collectedRevenue" dot={false} name="Collected revenue" stroke="#10B981" strokeWidth={2} type="monotone" />
                <Line dataKey="platformCommission" dot={false} name="Illustrative commission" stroke="#8B5CF6" strokeWidth={2} type="monotone" />
                <Line dataKey="estimatedOwnerPayout" dot={false} name="Estimated owner payout" stroke="#F59E0B" strokeWidth={2} type="monotone" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      <section
        aria-label="Refund statistics"
        className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.8fr)]"
      >
        <div className="min-w-0 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-[#0F172A]">Refund Statistics</h3>
            <p className="mt-1 text-xs leading-5 text-[#64748B]">
              Recorded refund amounts grouped by original booking date; no refund date is implied
            </p>
          </div>
          {analyticsRows.length === 0 ? (
            <div className="flex h-[240px] items-center justify-center text-sm text-slate-500">
              No refund records match the selected filters.
            </div>
          ) : (
            <div className="h-[240px] w-full min-w-0">
              <ResponsiveContainer height="100%" minWidth={0} width="100%">
                <AreaChart data={trendData} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                  <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 5" vertical={false} />
                  <XAxis axisLine={false} dataKey="label" tick={{ fill: '#94A3B8', fontSize: 11 }} tickLine={false} tickMargin={10} />
                  <YAxis axisLine={false} tick={{ fill: '#94A3B8', fontSize: 10 }} tickFormatter={(value: number) => formatCompactCurrency(value)} tickLine={false} tickMargin={8} width={65} />
                  <Tooltip contentStyle={chartTooltipStyle} formatter={(value) => formatCurrency(Number(value))} />
                  <Area dataKey="refundAmount" fill="#FEE2E2" name="Recorded refund amount" stroke="#EF4444" strokeWidth={2} type="monotone" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6">
          <h3 className="text-base font-semibold text-[#0F172A]">Refund Breakdown</h3>
          <p className="mt-1 text-xs leading-5 text-[#64748B]">Refund type is illustrative and compared with recorded collected revenue.</p>
          <dl className="mt-5 space-y-4">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <dt className="text-sm text-slate-600">Bookings with a recorded refund</dt>
              <dd className="font-semibold text-slate-900">{refundStatistics.refundedBookingCount}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <dt className="text-sm text-slate-600">Partial refunds</dt>
              <dd className="font-semibold text-amber-700">{refundStatistics.partialRefundCount}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <dt className="text-sm text-slate-600">Full refunds</dt>
              <dd className="font-semibold text-rose-700">{refundStatistics.fullRefundCount}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-sm font-medium text-slate-700">Recorded refund total</dt>
              <dd className="font-semibold text-slate-900">{formatCurrency(summary.refundAmount)}</dd>
            </div>
          </dl>
          <p className="mt-4 rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-500">
            Cancelled bookings remain separately visible in booking status and are not treated as refund records unless a refund amount is explicitly listed.
          </p>
        </div>
      </section>

      <section className="min-w-0 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-[#0F172A]">Booking Analytics Records</h3>
            <p className="mt-1 text-xs leading-5 text-[#64748B]">
              {analyticsRows.length} matching records from {ADMIN_ANALYTICS_DATASET_NAME}
            </p>
          </div>
          {hasFilters && (
            <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-700">
              Filtered demonstration view
            </span>
          )}
        </div>
        <DataTable
          caption="Filtered Admin demonstration booking analytics"
          columns={columns}
          emptyMessage="No booking records match your search and filters."
          getRowKey={(row) => row.bookingReference}
          rows={visibleAnalyticsRows}
          tableClassName="w-full min-w-[1450px] border-collapse text-left"
        />
        <Pagination
          ariaLabel="Booking analytics records pagination"
          currentPage={safeCurrentPage}
          onPageChange={setCurrentPage}
          onRecordsPerPageChange={(value) => {
            setPageSize(value)
            setCurrentPage(1)
          }}
          recordsPerPage={pageSize}
          totalRecords={analyticsRows.length}
        />
        <p className="mt-3 text-xs leading-5 text-slate-500">
          Gross booking value, collected revenue, commission, refunds, and estimated owner payout are separate figures. Estimated owner payout is not a payout record.
        </p>
      </section>
    </div>
  )
}

export default Reports
