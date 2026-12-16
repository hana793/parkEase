import { useEffect, useMemo, useState } from 'react'
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Eye,
  FileText,
  MessageSquareWarning,
  Search,
  UserRound,
  X,
  XCircle,
} from 'lucide-react'
import type { DataTableColumn } from '../../components/common/DataTable'
import DataTable from '../../components/common/DataTable'
import StatCard from '../../components/common/StatCard'
import {
  adminBookingRecords,
  adminCustomerRecords,
  adminOwnerRecords,
  adminPropertyApprovalRecords,
} from '../../data/adminMockData'
import {
  adminComplaintRecords,
} from '../../data/adminComplaintMockData'
import type {
  AdminComplaintCategory,
  AdminComplaintRecord,
  AdminComplaintReporterType,
  AdminComplaintStatus,
} from '../../data/adminComplaintMockData'
import { formatDate, getIndiaDateKey } from '../../utils/formatDate'

type ComplaintStatusFilter = 'All' | AdminComplaintStatus
type ComplaintCategoryFilter = 'All' | AdminComplaintCategory
type ReporterRecord = (typeof adminCustomerRecords)[number] | (typeof adminOwnerRecords)[number]

const complaintStatusFilters: ComplaintStatusFilter[] = [
  'All',
  'Open',
  'In Progress',
  'Resolved',
  'Rejected',
]
const complaintCategoryFilters: ComplaintCategoryFilter[] = [
  'All',
  'Parking experience',
  'Payment',
  'Property / owner',
  'Other',
]
const pageSizeOptions = [5, 10, 20]

const complaintStatusStyles: Record<AdminComplaintStatus, string> = {
  Open: 'bg-blue-50 text-blue-700 ring-blue-600/10',
  'In Progress': 'bg-amber-50 text-amber-700 ring-amber-600/10',
  Resolved: 'bg-emerald-50 text-emerald-700 ring-emerald-600/10',
  Rejected: 'bg-red-50 text-red-700 ring-red-600/10',
}

function ComplaintStatusBadge({ status }: { status: AdminComplaintStatus }) {
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ${complaintStatusStyles[status]}`}>
      {status}
    </span>
  )
}

function getReporter(complaint: AdminComplaintRecord): ReporterRecord | undefined {
  if (complaint.reporterType === 'Customer') {
    return adminCustomerRecords.find((customer) => customer.id === complaint.reporterId)
  }

  return adminOwnerRecords.find((owner) => owner.id === complaint.reporterId)
}

function getBooking(complaint: AdminComplaintRecord) {
  return complaint.bookingId
    ? adminBookingRecords.find((booking) => booking.id === complaint.bookingId)
    : undefined
}

function getProperty(complaint: AdminComplaintRecord) {
  const propertyId = complaint.propertyId ?? getBooking(complaint)?.propertyId
  return propertyId
    ? adminPropertyApprovalRecords.find((property) => property.id === propertyId)
    : undefined
}

function getReporterTypeLabel(type: AdminComplaintReporterType): string {
  return type === 'Customer' ? 'Customer' : 'Parking owner'
}

function ComplaintDetails({
  complaint,
  nextStatus,
  onClose,
  onStatusChange,
  onApplyStatus,
}: {
  complaint: AdminComplaintRecord
  nextStatus: AdminComplaintStatus
  onClose: () => void
  onStatusChange: (status: AdminComplaintStatus) => void
  onApplyStatus: () => void
}) {
  const reporter = getReporter(complaint)
  const booking = getBooking(complaint)
  const property = getProperty(complaint)
  const propertyOwner = property
    ? adminOwnerRecords.find((owner) => owner.id === property.ownerId)
    : undefined
  const reporterEmail = reporter?.email ?? 'Contact unavailable'
  const reporterPhone = reporter?.phone ?? 'Contact unavailable'
  const propertyAddress = property
    ? [
      property.data.location.addressLine1,
      property.data.location.area,
      property.data.location.city,
      property.data.location.state,
      property.data.location.pinCode,
    ].filter(Boolean).join(', ')
    : 'No linked property'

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
        aria-labelledby="complaint-details-title"
        aria-modal="true"
        className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-xl sm:p-6"
        role="dialog"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
              Demonstration complaint
            </p>
            <h2 className="mt-1 text-xl font-semibold text-slate-900" id="complaint-details-title">
              {complaint.subject}
            </h2>
            <p className="mt-1 break-all text-sm text-slate-500">{complaint.id}</p>
          </div>
          <button
            aria-label="Close complaint details"
            className="shrink-0 rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-blue-600"
            onClick={onClose}
            type="button"
          >
            <X aria-hidden="true" size={18} />
          </button>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <section aria-labelledby="complaint-information-title" className="rounded-xl border border-slate-100 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-slate-900" id="complaint-information-title">
                Complaint information
              </h3>
              <ComplaintStatusBadge status={complaint.status} />
            </div>
            <dl className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-xs text-slate-500">Category</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">{complaint.category}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Submitted</dt>
                <dd className="mt-1 text-sm text-slate-800">
                  {formatDate(complaint.submittedAt, {
                    day: '2-digit',
                    hour: 'numeric',
                    minute: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-slate-500">Description</dt>
                <dd className="mt-1 text-sm leading-6 text-slate-700">{complaint.description}</dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="complaint-reporter-title" className="rounded-xl border border-slate-100 p-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900" id="complaint-reporter-title">
              <UserRound aria-hidden="true" className="text-slate-400" size={16} />
              {getReporterTypeLabel(complaint.reporterType)} information
            </h3>
            <dl className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-xs text-slate-500">Name</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">{reporter?.name ?? 'Reporter record unavailable'}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Record ID</dt>
                <dd className="mt-1 text-sm text-slate-800">{complaint.reporterId}</dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs text-slate-500">Email</dt>
                <dd className="mt-1 break-all text-sm text-slate-800">{reporterEmail}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Phone</dt>
                <dd className="mt-1 text-sm text-slate-800">{reporterPhone}</dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="complaint-booking-title" className="rounded-xl border border-slate-100 p-4">
            <h3 className="text-sm font-semibold text-slate-900" id="complaint-booking-title">
              Related booking
            </h3>
            {booking ? (
              <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-slate-500">Booking reference</dt>
                  <dd className="mt-1 text-sm font-medium text-slate-800">{booking.bookingReference}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Booking status</dt>
                  <dd className="mt-1 text-sm text-slate-800">{booking.status}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Booking ID</dt>
                  <dd className="mt-1 break-all text-sm text-slate-800">{booking.id}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Booking date</dt>
                  <dd className="mt-1 text-sm text-slate-800">
                    {formatDate(booking.bookingCreatedAt, { day: '2-digit', month: 'short', year: 'numeric' })}
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="mt-3 text-sm text-slate-500">No booking is linked to this demonstration complaint.</p>
            )}
          </section>

          <section aria-labelledby="complaint-property-title" className="rounded-xl border border-slate-100 p-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900" id="complaint-property-title">
              <Building2 aria-hidden="true" className="text-slate-400" size={16} />
              Related property
            </h3>
            {property ? (
              <dl className="mt-3 grid gap-3">
                <div>
                  <dt className="text-xs text-slate-500">Property name</dt>
                  <dd className="mt-1 text-sm font-medium text-slate-800">{property.data.basic.name}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Property ID</dt>
                  <dd className="mt-1 text-sm text-slate-800">{property.id}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Address</dt>
                  <dd className="mt-1 text-sm leading-5 text-slate-700">{propertyAddress}</dd>
                </div>
                {propertyOwner && (
                  <div>
                    <dt className="text-xs text-slate-500">Property owner</dt>
                    <dd className="mt-1 text-sm text-slate-800">
                      {propertyOwner.name} · {propertyOwner.id}
                    </dd>
                  </div>
                )}
              </dl>
            ) : (
              <p className="mt-3 text-sm text-slate-500">No property is linked to this demonstration complaint.</p>
            )}
          </section>

          <section aria-labelledby="complaint-evidence-title" className="rounded-xl border border-slate-100 p-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900" id="complaint-evidence-title">
              <FileText aria-hidden="true" className="text-slate-400" size={16} />
              Supporting evidence
            </h3>
            {complaint.evidence.length > 0 ? (
              <ul className="mt-3 space-y-3">
                {complaint.evidence.map((evidence) => (
                  <li className="rounded-lg bg-slate-50 p-3" key={evidence.id}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="break-all text-sm font-medium text-slate-800">{evidence.fileName}</p>
                      <span className="rounded-full bg-white px-2 py-1 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200">
                        {evidence.fileType} · demo
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-5 text-slate-500">{evidence.description}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-slate-500">No demonstration evidence is attached.</p>
            )}
          </section>

          <section aria-labelledby="complaint-response-title" className="rounded-xl border border-slate-100 p-4">
            <h3 className="text-sm font-semibold text-slate-900" id="complaint-response-title">
              Admin response and resolution
            </h3>
            <dl className="mt-3 space-y-3">
              <div>
                <dt className="text-xs text-slate-500">Admin response</dt>
                <dd className="mt-1 text-sm leading-5 text-slate-700">
                  {complaint.adminResponse ?? 'No demonstration response has been recorded.'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Resolution details</dt>
                <dd className="mt-1 text-sm leading-5 text-slate-700">
                  {complaint.resolutionDetails ?? 'No demonstration resolution details have been recorded.'}
                </dd>
              </div>
            </dl>
          </section>
        </div>

        <section aria-labelledby="demo-status-action-title" className="mt-5 rounded-xl border border-blue-100 bg-blue-50/60 p-4">
          <div className="flex items-start gap-3">
            <MessageSquareWarning aria-hidden="true" className="mt-0.5 shrink-0 text-blue-600" size={18} />
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold text-slate-900" id="demo-status-action-title">
                Demonstration-only status action
              </h3>
              <p className="mt-1 text-xs leading-5 text-slate-600">
                This changes only the page&apos;s local mock state. It does not contact the reporter, create a response,
                record a resolution, or call a backend. Allowed status transitions need confirmation from Person 2.
              </p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <label className="min-w-0 flex-1">
                  <span className="sr-only">Select demonstration complaint status</span>
                  <select
                    aria-label="Select demonstration complaint status"
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    onChange={(event) => {
                      const nextStatus = complaintStatusFilters.find(
                        (status) => status === event.currentTarget.value,
                      )
                      if (nextStatus && nextStatus !== 'All') {
                        onStatusChange(nextStatus)
                      }
                    }}
                    value={nextStatus}
                  >
                    {complaintStatusFilters
                      .filter((status): status is AdminComplaintStatus => status !== 'All')
                      .map((status) => (
                        <option key={status} value={status}>{status} (demo)</option>
                      ))}
                  </select>
                </label>
                <button
                  className="h-10 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                  disabled={nextStatus === complaint.status}
                  onClick={onApplyStatus}
                  type="button"
                >
                  Apply demo status
                </button>
              </div>
            </div>
          </div>
        </section>
      </section>
    </div>
  )
}

function Complaints() {
  const [complaints, setComplaints] = useState<AdminComplaintRecord[]>(adminComplaintRecords)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<ComplaintStatusFilter>('All')
  const [categoryFilter, setCategoryFilter] = useState<ComplaintCategoryFilter>('All')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [pageSize, setPageSize] = useState(5)
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedComplaintId, setSelectedComplaintId] = useState<string | null>(null)
  const [nextStatus, setNextStatus] = useState<AdminComplaintStatus>('Open')
  const [actionNotice, setActionNotice] = useState('')

  const filteredComplaints = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()

    return complaints.filter((complaint) => {
      const reporter = getReporter(complaint)
      const booking = getBooking(complaint)
      const property = getProperty(complaint)
      const matchesSearch = !query || [
        complaint.id,
        complaint.subject,
        complaint.description,
        complaint.reporterId,
        reporter?.name ?? '',
        complaint.category,
        booking?.bookingReference ?? '',
        property?.data.basic.name ?? '',
      ].some((value) => value.toLocaleLowerCase().includes(query))
      const matchesStatus = statusFilter === 'All' || complaint.status === statusFilter
      const matchesCategory = categoryFilter === 'All' || complaint.category === categoryFilter
      const submittedDate = getIndiaDateKey(complaint.submittedAt)

      return matchesSearch
        && matchesStatus
        && matchesCategory
        && (!dateFrom || submittedDate >= dateFrom)
        && (!dateTo || submittedDate <= dateTo)
    })
  }, [categoryFilter, complaints, dateFrom, dateTo, search, statusFilter])

  const openCount = complaints.filter((complaint) => complaint.status === 'Open').length
  const inProgressCount = complaints.filter((complaint) => complaint.status === 'In Progress').length
  const resolvedCount = complaints.filter((complaint) => complaint.status === 'Resolved').length
  const rejectedCount = complaints.filter((complaint) => complaint.status === 'Rejected').length
  const totalPages = Math.max(1, Math.ceil(filteredComplaints.length / pageSize))
  const pageStartIndex = (currentPage - 1) * pageSize
  const visibleComplaints = filteredComplaints.slice(pageStartIndex, pageStartIndex + pageSize)
  const firstVisibleRecord = filteredComplaints.length === 0 ? 0 : pageStartIndex + 1
  const lastVisibleRecord = Math.min(pageStartIndex + pageSize, filteredComplaints.length)
  const hasFilters = Boolean(
    search || statusFilter !== 'All' || categoryFilter !== 'All' || dateFrom || dateTo,
  )
  const selectedComplaint = complaints.find((complaint) => complaint.id === selectedComplaintId) ?? null

  useEffect(() => {
    if (!selectedComplaint) {
      return
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setSelectedComplaintId(null)
      }
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [selectedComplaint])

  function updateStatusFilter(value: string) {
    const nextFilter = complaintStatusFilters.find((filter) => filter === value)
    if (nextFilter) {
      setStatusFilter(nextFilter)
      setCurrentPage(1)
    }
  }

  function updateCategoryFilter(value: string) {
    const nextFilter = complaintCategoryFilters.find((filter) => filter === value)
    if (nextFilter) {
      setCategoryFilter(nextFilter)
      setCurrentPage(1)
    }
  }

  function clearFilters() {
    setSearch('')
    setStatusFilter('All')
    setCategoryFilter('All')
    setDateFrom('')
    setDateTo('')
    setCurrentPage(1)
  }

  function openComplaintDetails(complaint: AdminComplaintRecord) {
    setSelectedComplaintId(complaint.id)
    setNextStatus(complaint.status)
  }

  function applyDemoStatus() {
    if (!selectedComplaint || selectedComplaint.status === nextStatus) {
      return
    }

    setComplaints((currentComplaints) => currentComplaints.map((complaint) => (
      complaint.id === selectedComplaint.id
        ? { ...complaint, status: nextStatus }
        : complaint
    )))
    setActionNotice(
      `${selectedComplaint.id} was updated to "${nextStatus}" in this page's demonstration state only. No reporter or backend was contacted.`,
    )
    setSelectedComplaintId(null)
    setCurrentPage(1)
  }

  const columns: DataTableColumn<AdminComplaintRecord>[] = [
    {
      key: 'id',
      header: 'Complaint ID',
      render: (complaint) => (
        <span className="whitespace-nowrap font-semibold text-slate-800">{complaint.id}</span>
      ),
    },
    {
      key: 'subject',
      header: 'Complaint',
      render: (complaint) => (
        <div className="min-w-40 max-w-64">
          <p className="truncate font-medium text-slate-700" title={complaint.subject}>{complaint.subject}</p>
          <p className="mt-1 truncate text-[11px] text-slate-400" title={complaint.description}>
            {complaint.description}
          </p>
        </div>
      ),
    },
    {
      key: 'reporter',
      header: 'Reported By',
      render: (complaint) => {
        const reporter = getReporter(complaint)
        return (
          <div className="whitespace-nowrap">
            <p className="font-medium text-slate-700">{reporter?.name ?? 'Reporter unavailable'}</p>
            <p className="mt-1 text-[11px] text-slate-400">
              {getReporterTypeLabel(complaint.reporterType)} · {complaint.reporterId}
            </p>
          </div>
        )
      },
    },
    {
      key: 'category',
      header: 'Category',
      render: (complaint) => <span className="whitespace-nowrap">{complaint.category}</span>,
    },
    {
      key: 'related',
      header: 'Related Record',
      render: (complaint) => {
        const booking = getBooking(complaint)
        const property = getProperty(complaint)
        return (
          <div className="min-w-32">
            <p className="font-medium text-slate-700">
              {booking?.bookingReference ?? property?.data.basic.name ?? 'No linked record'}
            </p>
            {booking && property && (
              <p className="mt-1 max-w-40 truncate text-[11px] text-slate-400">
                {property.data.basic.name}
              </p>
            )}
          </div>
        )
      },
    },
    {
      key: 'submittedAt',
      header: 'Submitted',
      render: (complaint) => (
        <span className="whitespace-nowrap">
          {formatDate(complaint.submittedAt, { day: '2-digit', month: 'short', year: 'numeric' })}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (complaint) => <ComplaintStatusBadge status={complaint.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      headerClassName: 'text-right',
      cellClassName: 'text-right',
      render: (complaint) => (
        <button
          aria-label={`View complaint ${complaint.id} details`}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 font-semibold text-blue-600 transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600"
          onClick={() => openComplaintDetails(complaint)}
          type="button"
        >
          <Eye aria-hidden="true" size={14} />
          View
        </button>
      ),
    },
  ]

  const summaryCards = [
    {
      title: 'Total Complaints',
      value: complaints.length.toLocaleString('en-IN'),
      description: 'Admin demonstration records only',
      icon: MessageSquareWarning,
      tone: 'blue' as const,
    },
    {
      title: 'Open',
      value: openCount.toLocaleString('en-IN'),
      description: 'Demo status; confirm canonical values',
      icon: Clock3,
      tone: 'orange' as const,
    },
    {
      title: 'In Progress',
      value: inProgressCount.toLocaleString('en-IN'),
      description: 'Demo status; no real review is in progress',
      icon: CalendarDays,
      tone: 'indigo' as const,
    },
    {
      title: 'Resolved',
      value: resolvedCount.toLocaleString('en-IN'),
      description: 'Demo status; no real resolution was made',
      icon: CheckCircle2,
      tone: 'emerald' as const,
    },
    {
      title: 'Rejected',
      value: rejectedCount.toLocaleString('en-IN'),
      description: 'Demo status; no real decision was made',
      icon: XCircle,
      tone: 'purple' as const,
    },
  ]

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-6">
      <section className="min-w-0">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-700">
          <MessageSquareWarning aria-hidden="true" size={13} />
          Demonstration data
        </span>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#0F172A] sm:text-[28px]">
          Complaints Management
        </h2>
        <p className="mt-1.5 text-sm leading-6 text-[#64748B]">
          Review fictional customer and owner reports. Status updates affect only this page&apos;s local demonstration state.
        </p>
      </section>

      <aside className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">
        <strong>Provisional demonstration values:</strong> status labels and categories shown here are for UI
        preview only. Person 2 must confirm the canonical categories, statuses, allowed transitions, and
        response/resolution requirements before backend behavior is represented.
      </aside>

      {actionNotice && (
        <div
          aria-live="polite"
          className="flex items-start justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          role="status"
        >
          <span>{actionNotice}</span>
          <button
            aria-label="Dismiss demonstration status notification"
            className="shrink-0 rounded p-1 text-emerald-800 hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-emerald-700"
            onClick={() => setActionNotice('')}
            type="button"
          >
            <X aria-hidden="true" size={16} />
          </button>
        </div>
      )}

      <section
        aria-label="Complaint summary"
        className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5"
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
        <div className="mb-5">
          <h3 className="text-base font-semibold text-[#0F172A]">Complaint Records</h3>
          <p className="mt-1 text-xs text-[#64748B]">
            Search and combine provisional status, category, and submission-date filters.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(240px,1.5fr)_repeat(4,minmax(140px,1fr))_auto]">
          <label className="relative min-w-0">
            <span className="sr-only">Search complaints</span>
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
              placeholder="ID, subject, reporter, booking, property..."
              type="search"
              value={search}
            />
          </label>

          <label>
            <span className="sr-only">Filter by complaint status</span>
            <select
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              onChange={(event) => updateStatusFilter(event.currentTarget.value)}
              value={statusFilter}
            >
              {complaintStatusFilters.map((filter) => (
                <option key={filter} value={filter}>
                  {filter === 'All' ? 'All demo statuses' : `${filter} (demo)`}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="sr-only">Filter by complaint category</span>
            <select
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              onChange={(event) => updateCategoryFilter(event.currentTarget.value)}
              value={categoryFilter}
            >
              {complaintCategoryFilters.map((filter) => (
                <option key={filter} value={filter}>
                  {filter === 'All' ? 'All demo categories' : filter}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="sr-only">Complaints from date</span>
            <input
              aria-label="Complaints from date"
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
            <span className="sr-only">Complaints through date</span>
            <input
              aria-label="Complaints through date"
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
          Date range filters use demonstration submission dates in Asia/Kolkata.
        </p>

        <div className="mt-5">
          <DataTable
            caption="Admin complaint demonstration records"
            columns={columns}
            emptyMessage="No complaints match your search and filters. Try changing or clearing the filters."
            getRowKey={(complaint) => complaint.id}
            rows={visibleComplaints}
          />
        </div>

        <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-xs text-slate-500">
              Showing {firstVisibleRecord}–{lastVisibleRecord} of {filteredComplaints.length} complaints
            </p>
            <label className="flex items-center gap-2 text-xs text-slate-500">
              Rows
              <select
                aria-label="Complaints per page"
                className="h-8 rounded-md border border-slate-200 bg-white px-2 text-xs text-slate-700 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
                onChange={(event) => {
                  setPageSize(Number(event.currentTarget.value))
                  setCurrentPage(1)
                }}
                value={pageSize}
              >
                {pageSizeOptions.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </label>
          </div>
          <div aria-label="Complaints pagination" className="flex items-center gap-2">
            <button
              aria-label="Previous complaints page"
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
              aria-label="Next complaints page"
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

      {selectedComplaint && (
        <ComplaintDetails
          complaint={selectedComplaint}
          nextStatus={nextStatus}
          onApplyStatus={applyDemoStatus}
          onClose={() => setSelectedComplaintId(null)}
          onStatusChange={setNextStatus}
        />
      )}
    </div>
  )
}

export default Complaints