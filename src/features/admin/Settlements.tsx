import { useEffect, useMemo, useState } from 'react'
import {
  Banknote,
  Building2,
  CheckCircle2,
  Clock3,
  Download,
  Eye,
  IndianRupee,
  Percent,
  Search,
} from 'lucide-react'
import type { DataTableColumn } from '../../components/common/DataTable'
import DataTable from '../../components/common/DataTable'
import Modal from '../../components/common/Modal'
import Pagination from '../../components/common/Pagination'
import StatusBadge from '../../components/common/StatusBadge'
import { useTableSorting } from '../../components/common/useTableSorting'
import StatCard from '../../components/common/StatCard'
import { adminBookingRecords, adminOwnerRecords, adminPropertyApprovalRecords } from '../../data/adminMockData'
import {
  ADMIN_DEMO_COMMISSION_RATE,
  adminSettlementRecords,
} from '../../data/adminSettlementMockData'
import type {
  AdminSettlementRecord,
  AdminSettlementStatus,
} from '../../data/adminSettlementMockData'
import { adminPaymentRecords } from '../../data/adminPaymentMockData'
import type { AdminBookingRecord, AdminPaymentStatus } from '../../types/admin.types'
import { calculateOwnerEarnings } from '../../utils/financials'
import { formatCurrency } from '../../utils/formatCurrency'
import { downloadCsv } from '../../utils/downloadCsv'
import { formatDate, getIndiaDateKey } from '../../utils/formatDate'

type SettlementStatusFilter = 'All' | AdminSettlementStatus
type ActiveSettlement = SettlementSummary | null

interface SettlementBookingBreakdown {
  booking: AdminBookingRecord
  propertyName: string
  paymentStatus: AdminPaymentStatus
  grossBookingValue: number
  refundAmount: number
  commission: number
  ownerPayout: number
}

interface SettlementSummary extends AdminSettlementRecord {
  ownerName: string
  bookingBreakdown: SettlementBookingBreakdown[]
  grossBookingValue: number
  platformCommission: number
  refunds: number
  estimatedOwnerPayout: number
}

const settlementStatusFilters: SettlementStatusFilter[] = [
  'All',
  'Demo Pending',
  'Demo Completed',
]
const pageSizeOptions = [5, 10, 20]

const settlementStatusStyles: Record<AdminSettlementStatus, string> = {
  'Demo Pending': 'bg-amber-50 text-amber-700 ring-amber-600/10',
  'Demo Completed': 'bg-emerald-50 text-emerald-700 ring-emerald-600/10',
}

function SettlementDetails({
  settlement,
  onClose,
}: {
  settlement: SettlementSummary
  onClose: () => void
}) {
  const commissionableGross = Math.max(0, settlement.grossBookingValue - settlement.refunds)

  return (
    <Modal
      closeLabel="Close settlement details"
      eyebrow="Demonstration settlement"
      onClose={onClose}
      open
      size="5xl"
      title="Settlement details"
    >
      <p className="mb-5 break-all text-sm text-slate-500">{settlement.id}</p>
      <div className="grid gap-5 md:grid-cols-2">
        <section aria-labelledby="settlement-summary-title" className="rounded-xl border border-slate-100 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-slate-900" id="settlement-summary-title">
              Settlement information
            </h3>
            <StatusBadge className={settlementStatusStyles[settlement.status]}>
              {settlement.status}
            </StatusBadge>
          </div>
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs text-slate-500">Owner</dt>
              <dd className="mt-1 text-sm font-medium text-slate-800">{settlement.ownerName}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Owner ID</dt>
              <dd className="mt-1 text-sm text-slate-800">{settlement.ownerId}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Settlement period</dt>
              <dd className="mt-1 text-sm text-slate-800">
                {formatDate(settlement.periodStart)} – {formatDate(settlement.periodEnd)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Demonstration date</dt>
              <dd className="mt-1 text-sm text-slate-800">
                {formatDate(settlement.settlementDate, {
                  day: '2-digit',
                  hour: 'numeric',
                  minute: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })}
              </dd>
            </div>
          </dl>
        </section>

        <section aria-labelledby="settlement-calculation-title" className="rounded-xl border border-slate-100 p-4">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900" id="settlement-calculation-title">
            <Percent aria-hidden="true" className="text-slate-400" size={16} />
            Illustrative commission calculation
          </h3>
          <dl className="mt-3 space-y-2.5 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">Eligible gross booking value</dt>
              <dd className="font-medium text-slate-800">{formatCurrency(settlement.grossBookingValue)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">Applicable refunds</dt>
              <dd className="font-medium text-red-700">− {formatCurrency(settlement.refunds)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">Commissionable base (gross less refunds)</dt>
              <dd className="font-medium text-slate-800">{formatCurrency(commissionableGross)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">Platform commission ({ADMIN_DEMO_COMMISSION_RATE * 100}%)</dt>
              <dd className="font-medium text-slate-800">− {formatCurrency(settlement.platformCommission)}</dd>
            </div>
            <div className="flex justify-between gap-3 border-t border-slate-100 pt-2.5">
              <dt className="font-semibold text-slate-900">Estimated owner payout</dt>
              <dd className="font-semibold text-slate-900">{formatCurrency(settlement.estimatedOwnerPayout)}</dd>
            </div>
          </dl>
          <p className="mt-3 text-xs leading-5 text-amber-800">
            Demonstration estimate only. It follows the existing frontend earnings helper, which calculates
            commission after refunds; Person 2 must confirm the settlement rule.
          </p>
        </section>
      </div>

      <section aria-labelledby="settlement-bookings-title" className="mt-5 rounded-xl border border-slate-100 p-4">
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-slate-900" id="settlement-bookings-title">
            Booking breakdown
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Each linked booking and its refund is counted once in this demonstration settlement.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <caption className="sr-only">Booking breakdown for {settlement.id}</caption>
            <thead>
              <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                <th className="pb-3 pr-4" scope="col">Booking</th>
                <th className="pb-3 pr-4" scope="col">Property</th>
                <th className="pb-3 pr-4" scope="col">Parking date</th>
                <th className="pb-3 pr-4" scope="col">Payment status</th>
                <th className="pb-3 pr-4 text-right" scope="col">Gross</th>
                <th className="pb-3 pr-4 text-right" scope="col">Refund</th>
                <th className="pb-3 text-right" scope="col">Commission</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {settlement.bookingBreakdown.map((item) => (
                <tr className="text-xs text-slate-600" key={item.booking.id}>
                  <td className="whitespace-nowrap py-3 pr-4 font-medium text-slate-800">
                    {item.booking.bookingReference}
                  </td>
                  <td className="py-3 pr-4">{item.propertyName}</td>
                  <td className="whitespace-nowrap py-3 pr-4">
                    {formatDate(item.booking.arrivalAt, { day: '2-digit', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="py-3 pr-4">{item.paymentStatus}</td>
                  <td className="whitespace-nowrap py-3 pr-4 text-right">{formatCurrency(item.grossBookingValue)}</td>
                  <td className="whitespace-nowrap py-3 pr-4 text-right">{formatCurrency(item.refundAmount)}</td>
                  <td className="whitespace-nowrap py-3 text-right">{formatCurrency(item.commission)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <p className="mt-4 rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-xs leading-5 text-blue-800">
        Demo status only. This page does not determine actual settlement eligibility, record a real payout,
        or update backend settlement status.
      </p>
    </Modal>
  )
}

function buildSettlementSummaries(): SettlementSummary[] {
  const assignedBookingIds = new Set<string>()

  return adminSettlementRecords.map((settlement) => {
    const owner = adminOwnerRecords.find((record) => record.id === settlement.ownerId)
    if (!owner) {
      throw new Error(`Settlement ${settlement.id} refers to missing owner ${settlement.ownerId}.`)
    }

    const bookingBreakdown = settlement.bookingIds.map((bookingId) => {
      if (assignedBookingIds.has(bookingId)) {
        throw new Error(`Booking ${bookingId} is assigned to more than one demo settlement.`)
      }
      assignedBookingIds.add(bookingId)

      const booking = adminBookingRecords.find((record) => record.id === bookingId)
      if (!booking) {
        throw new Error(`Settlement ${settlement.id} refers to missing booking ${bookingId}.`)
      }
      if (booking.status === 'Cancelled') {
        throw new Error(`Demo settlement ${settlement.id} includes a cancelled booking ${bookingId}.`)
      }

      const payment = adminPaymentRecords.find((record) => record.bookingId === bookingId)
      if (!payment || (payment.paymentStatus !== 'Paid' && payment.paymentStatus !== 'Refunded')) {
        throw new Error(`Demo settlement ${settlement.id} includes an ineligible payment for ${bookingId}.`)
      }
      if (payment.refundAmount > booking.amount) {
        throw new RangeError(`Refund amount exceeds booking amount for ${bookingId}.`)
      }

      const property = adminPropertyApprovalRecords.find((record) => record.id === booking.propertyId)
      if (!property) {
        throw new Error(`Booking ${bookingId} refers to missing property ${booking.propertyId}.`)
      }
      if (property.ownerId !== settlement.ownerId) {
        throw new Error(`Booking ${bookingId} does not belong to settlement owner ${settlement.ownerId}.`)
      }

      const earnings = calculateOwnerEarnings(booking.amount, payment.refundAmount)

      return {
        booking,
        propertyName: property.data.basic.name,
        paymentStatus: payment.paymentStatus,
        grossBookingValue: booking.amount,
        refundAmount: payment.refundAmount,
        commission: earnings.commission,
        ownerPayout: earnings.ownerEarnings,
      }
    })

    if (bookingBreakdown.length === 0) {
      throw new Error(`Demo settlement ${settlement.id} must include at least one booking.`)
    }

    const totals = bookingBreakdown.reduce(
      (current, item) => ({
        grossBookingValue: current.grossBookingValue + item.grossBookingValue,
        platformCommission: current.platformCommission + item.commission,
        refunds: current.refunds + item.refundAmount,
        estimatedOwnerPayout: current.estimatedOwnerPayout + item.ownerPayout,
      }),
      { grossBookingValue: 0, platformCommission: 0, refunds: 0, estimatedOwnerPayout: 0 },
    )

    return {
      ...settlement,
      ownerName: owner.name,
      bookingBreakdown,
      ...totals,
    }
  })
}

function Settlements() {
  const settlements = useMemo(() => buildSettlementSummaries(), [])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<SettlementStatusFilter>('All')
  const [ownerFilter, setOwnerFilter] = useState('All')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [pageSize, setPageSize] = useState(5)
  const [currentPage, setCurrentPage] = useState(1)
  const [activeSettlement, setActiveSettlement] = useState<ActiveSettlement>(null)

  const filteredSettlements = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()

    return settlements.filter((settlement) => {
      const matchesSearch = !query || [
        settlement.id,
        settlement.ownerId,
        settlement.ownerName,
        ...settlement.bookingBreakdown.map((item) => item.booking.bookingReference),
        ...settlement.bookingBreakdown.map((item) => item.propertyName),
      ].some((value) => value.toLocaleLowerCase().includes(query))
      const matchesStatus = statusFilter === 'All' || settlement.status === statusFilter
      const matchesOwner = ownerFilter === 'All' || settlement.ownerId === ownerFilter
      const settlementDate = getIndiaDateKey(settlement.settlementDate)

      return matchesSearch
        && matchesStatus
        && matchesOwner
        && (!dateFrom || settlementDate >= dateFrom)
        && (!dateTo || settlementDate <= dateTo)
    })
  }, [dateFrom, dateTo, ownerFilter, search, settlements, statusFilter])

  const totalGrossBookingValue = settlements.reduce(
    (total, settlement) => total + settlement.grossBookingValue,
    0,
  )
  const totalPlatformCommission = settlements.reduce(
    (total, settlement) => total + settlement.platformCommission,
    0,
  )
  const totalOwnerPayout = settlements.reduce(
    (total, settlement) => total + settlement.estimatedOwnerPayout,
    0,
  )
  const pendingCount = settlements.filter((settlement) => settlement.status === 'Demo Pending').length
  const completedCount = settlements.filter((settlement) => settlement.status === 'Demo Completed').length
  const pageStartIndex = (currentPage - 1) * pageSize
  const hasFilters = Boolean(
    search || statusFilter !== 'All' || ownerFilter !== 'All' || dateFrom || dateTo,
  )
  const owners = Array.from(
    new Map(settlements.map((settlement) => [settlement.ownerId, settlement.ownerName])).entries(),
  ).sort((left, right) => left[1].localeCompare(right[1]))

  useEffect(() => {
    if (!activeSettlement) {
      return
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setActiveSettlement(null)
      }
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [activeSettlement])

  function updateStatusFilter(value: string) {
    const nextFilter = settlementStatusFilters.find((filter) => filter === value)
    if (nextFilter) {
      setStatusFilter(nextFilter)
      setCurrentPage(1)
    }
  }

  function clearFilters() {
    setSearch('')
    setStatusFilter('All')
    setOwnerFilter('All')
    setDateFrom('')
    setDateTo('')
    setCurrentPage(1)
  }

  function exportCsv() {
    const headers = [
      'Settlement ID',
      'Owner Name',
      'Booking References',
      'Gross Booking Value (INR)',
      'Platform Commission (INR)',
      'Refunds (INR)',
      'Estimated Owner Payout (INR)',
      'Demo Settlement Status',
      'Settlement Date (Asia/Kolkata)',
    ]
    const rows = sortedRows.map((settlement) => [
      settlement.id,
      settlement.ownerName,
      settlement.bookingBreakdown.map((item) => item.booking.bookingReference).join('; '),
      settlement.grossBookingValue,
      settlement.platformCommission,
      settlement.refunds,
      settlement.estimatedOwnerPayout,
      settlement.status,
      settlement.settlementDate,
    ])
    downloadCsv(`parkease-settlements-${getIndiaDateKey(new Date())}.csv`, [headers, ...rows])
  }

  const columns: DataTableColumn<SettlementSummary>[] = [
    {
      key: 'id',
      header: 'Settlement ID',
      sortValue: (settlement) => settlement.id,
      render: (settlement) => (
        <span className="whitespace-nowrap font-semibold text-slate-800">{settlement.id}</span>
      ),
    },
    {
      key: 'owner',
      header: 'Owner Name',
      sortValue: (settlement) => settlement.ownerName,
      render: (settlement) => (
        <div className="whitespace-nowrap">
          <p className="font-medium text-slate-700">{settlement.ownerName}</p>
          <p className="mt-1 text-[11px] text-slate-400">{settlement.ownerId}</p>
        </div>
      ),
    },
    {
      key: 'gross',
      header: 'Gross Booking Value',
      sortType: 'currency',
      sortValue: (settlement) => settlement.grossBookingValue,
      headerClassName: 'text-right',
      cellClassName: 'whitespace-nowrap text-right text-slate-800',
      render: (settlement) => formatCurrency(settlement.grossBookingValue),
    },
    {
      key: 'commission',
      header: 'Platform Commission',
      sortType: 'currency',
      sortValue: (settlement) => settlement.platformCommission,
      headerClassName: 'text-right',
      cellClassName: 'whitespace-nowrap text-right text-slate-800',
      render: (settlement) => formatCurrency(settlement.platformCommission),
    },
    {
      key: 'refunds',
      header: 'Refunds',
      sortType: 'currency',
      sortValue: (settlement) => settlement.refunds,
      headerClassName: 'text-right',
      cellClassName: 'whitespace-nowrap text-right text-red-700',
      render: (settlement) => formatCurrency(settlement.refunds),
    },
    {
      key: 'payout',
      header: 'Estimated Owner Payout',
      sortType: 'currency',
      sortValue: (settlement) => settlement.estimatedOwnerPayout,
      headerClassName: 'text-right',
      cellClassName: 'whitespace-nowrap text-right font-semibold text-slate-800',
      render: (settlement) => formatCurrency(settlement.estimatedOwnerPayout),
    },
    {
      key: 'status',
      header: 'Settlement Status',
      sortValue: (settlement) => settlement.status,
      render: (settlement) => (
        <StatusBadge className={settlementStatusStyles[settlement.status]}>
          {settlement.status}
        </StatusBadge>
      ),
    },
    {
      key: 'date',
      header: 'Settlement Date',
      sortType: 'date',
      sortValue: (settlement) => settlement.settlementDate,
      render: (settlement) => (
        <span className="whitespace-nowrap">
          {formatDate(settlement.settlementDate, { day: '2-digit', month: 'short', year: 'numeric' })}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      headerClassName: 'text-right',
      cellClassName: 'text-right',
      render: (settlement) => (
        <button
          aria-label={`View settlement ${settlement.id} details`}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 font-semibold text-blue-600 transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600"
          onClick={() => setActiveSettlement(settlement)}
          type="button"
        >
          <Eye aria-hidden="true" size={14} />
          View
        </button>
      ),
    },
  ]

  const { sortedRows, sortState, toggleSort } = useTableSorting(
    filteredSettlements,
    columns,
    () => setCurrentPage(1),
  )
  const visibleSettlements = sortedRows.slice(pageStartIndex, pageStartIndex + pageSize)

  const summaryCards = [
    {
      title: 'Total Settlements',
      value: settlements.length.toLocaleString('en-IN'),
      description: 'Admin demonstration records only',
      icon: Banknote,
      tone: 'blue' as const,
    },
    {
      title: 'Pending Settlements',
      value: pendingCount.toLocaleString('en-IN'),
      description: 'Demo status; not an actual payout state',
      icon: Clock3,
      tone: 'orange' as const,
    },
    {
      title: 'Completed Settlements',
      value: completedCount.toLocaleString('en-IN'),
      description: 'Demo status; no real payout was made',
      icon: CheckCircle2,
      tone: 'green' as const,
    },
    {
      title: 'Total Gross Booking Value',
      value: formatCurrency(totalGrossBookingValue),
      description: 'Eligible linked demo bookings',
      icon: IndianRupee,
      tone: 'indigo' as const,
    },
    {
      title: 'Total Platform Commission',
      value: formatCurrency(totalPlatformCommission),
      description: 'Illustrative 10% commission rule',
      icon: Percent,
      tone: 'purple' as const,
    },
    {
      title: 'Total Owner Payout',
      value: formatCurrency(totalOwnerPayout),
      description: 'Estimated demo amount; not processed',
      icon: Building2,
      tone: 'emerald' as const,
    },
  ]

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-6">
      <section className="min-w-0">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-700">
          <Banknote aria-hidden="true" size={13} />
          Demonstration data
        </span>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#0F172A] sm:text-[28px]">
          Settlements Management
        </h2>
        <p className="mt-1.5 text-sm leading-6 text-[#64748B]">
          Review illustrative owner settlement calculations. No real payout is initiated or marked complete.
        </p>
      </section>

      <aside className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">
        <strong>Calculation assumption for frontend demonstration:</strong> only explicitly listed,
        non-cancelled bookings with Paid or Refunded payment status are included. This sample selection does
        not define actual eligibility; booking completion requirements, the rate, and refund treatment need
        confirmation from Person 2. Commission follows the existing Owner earnings helper and is calculated
        after refunds.
      </aside>

      <section
        aria-label="Settlement summary"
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

      <section className="min-w-0 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-[#0F172A]">Settlement Records</h3>
            <p className="mt-1 text-xs text-[#64748B]">
              Search and combine demo status, owner, and settlement-date filters.
            </p>
          </div>
          <button
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-blue-600"
            disabled={filteredSettlements.length === 0}
            onClick={exportCsv}
            type="button"
          >
            <Download aria-hidden="true" size={16} />
            Export filtered CSV
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(220px,1.5fr)_repeat(4,minmax(140px,1fr))_auto]">
          <label className="relative min-w-0">
            <span className="sr-only">Search settlements</span>
            <Search
              aria-hidden="true"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={16}
            />
            <input
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              onChange={(event) => {
                setSearch(event.currentTarget.value)
                setCurrentPage(1)
              }}
              placeholder="Settlement, owner, booking, property..."
              type="search"
              value={search}
            />
          </label>

          <label>
            <span className="sr-only">Filter by settlement status</span>
            <select
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              onChange={(event) => updateStatusFilter(event.currentTarget.value)}
              value={statusFilter}
            >
              <option value="All">All demo statuses</option>
              <option value="Demo Pending">Demo pending</option>
              <option value="Demo Completed">Demo completed</option>
            </select>
          </label>

          <label>
            <span className="sr-only">Filter by owner</span>
            <select
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              onChange={(event) => {
                setOwnerFilter(event.currentTarget.value)
                setCurrentPage(1)
              }}
              value={ownerFilter}
            >
              <option value="All">All owners</option>
              {owners.map(([ownerId, ownerName]) => (
                <option key={ownerId} value={ownerId}>{ownerName}</option>
              ))}
            </select>
          </label>

          <label>
            <span className="sr-only">Settlements from date</span>
            <input
              aria-label="Settlements from date"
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
            <span className="sr-only">Settlements through date</span>
            <input
              aria-label="Settlements through date"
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
          Date range filters use demonstration settlement dates in Asia/Kolkata. CSV includes matching records only.
        </p>

        <div className="mt-5">
          <DataTable
            caption="Admin settlement demonstration records"
            columns={columns}
            emptyMessage="No settlements match your search and filters. Try changing or clearing the filters."
            getRowKey={(settlement) => settlement.id}
            onSortChange={toggleSort}
            rows={visibleSettlements}
            sortState={sortState}
          />
        </div>

        <div className="mt-4">
          <Pagination
            ariaLabel="Settlements pagination"
            currentPage={currentPage}
            onPageChange={setCurrentPage}
            onRecordsPerPageChange={(nextPageSize) => {
              setPageSize(nextPageSize)
              setCurrentPage(1)
            }}
            recordsPerPage={pageSize}
            recordsPerPageOptions={pageSizeOptions}
            totalRecords={filteredSettlements.length}
          />
        </div>
      </section>

      {activeSettlement && (
        <SettlementDetails
          onClose={() => setActiveSettlement(null)}
          settlement={activeSettlement}
        />
      )}
    </div>
  )
}

export default Settlements
