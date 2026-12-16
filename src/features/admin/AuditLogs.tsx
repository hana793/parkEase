import { useMemo, useState } from 'react'
import {
  Activity,
  CalendarDays,
  ClipboardList,
  Download,
  Eye,
  Filter,
  Search,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react'
import type { DataTableColumn } from '../../components/common/DataTable'
import DataTable from '../../components/common/DataTable'
import StatCard from '../../components/common/StatCard'
import {
  ADMIN_AUDIT_DEMO_DATASET_NAME,
  adminAuditLogRecords,
} from '../../data/adminAuditLogMockData'
import type {
  AdminAuditActionType,
  AdminAuditActivityType,
  AdminAuditLogRecord,
  AdminAuditModule,
} from '../../data/adminAuditLogMockData'
import { formatDate, getIndiaDateKey, getIndiaDateKeyDaysAgo } from '../../utils/formatDate'

type ModuleFilter = 'All' | AdminAuditModule
type ActionTypeFilter = 'All' | AdminAuditActionType

const pageSizeOptions = [5, 10, 20]
const moduleOptions = [...new Set(adminAuditLogRecords.map((record) => record.module))]
const actionTypeOptions = [...new Set(adminAuditLogRecords.map((record) => record.actionType))]
const adminUserOptions = [
  ...new Map(
    adminAuditLogRecords
      .filter((record) => record.actor.role === 'Fictional Administrator')
      .map((record) => [record.actor.id, record.actor]),
  ).values(),
]

const activityTypeStyles: Record<AdminAuditActivityType, string> = {
  'Admin Action': 'bg-blue-50 text-blue-700 ring-blue-600/10',
  'System Demo Event': 'bg-violet-50 text-violet-700 ring-violet-600/10',
}

function formatAuditTimestamp(timestamp: string): string {
  return formatDate(timestamp, {
    day: '2-digit',
    hour: 'numeric',
    minute: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function formatDateKey(dateKey: string): string {
  return formatDate(`${dateKey}T12:00:00+05:30`, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function escapeCsv(value: string): string {
  return `"${value.replace(/"/g, '""')}"`
}

function ActivityTypeBadge({ activityType }: { activityType: AdminAuditActivityType }) {
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ${activityTypeStyles[activityType]}`}>
      {activityType === 'Admin Action' ? 'Admin Action · Demo' : 'System Event · Demo'}
    </span>
  )
}

function ActivityDetails({
  record,
  onClose,
}: {
  record: AdminAuditLogRecord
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
        aria-labelledby="audit-details-title"
        aria-modal="true"
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-xl sm:p-6"
        role="dialog"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-blue-700">
              Demonstration record
            </span>
            <h2 className="mt-2 break-all text-xl font-semibold text-slate-900" id="audit-details-title">
              Activity details
            </h2>
            <p className="mt-1 break-all text-sm text-slate-500">{record.id}</p>
          </div>
          <button
            aria-label="Close activity details"
            className="shrink-0 rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-blue-600"
            onClick={onClose}
            type="button"
          >
            <X aria-hidden="true" size={18} />
          </button>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <section aria-labelledby="activity-info-title" className="rounded-xl border border-slate-100 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-slate-900" id="activity-info-title">
                Activity information
              </h3>
              <ActivityTypeBadge activityType={record.activityType} />
            </div>
            <dl className="mt-4 space-y-3">
              <div>
                <dt className="text-xs text-slate-500">Action</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">{record.action}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Action type</dt>
                <dd className="mt-1 text-sm text-slate-800">{record.actionType}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Module</dt>
                <dd className="mt-1 text-sm text-slate-800">{record.module}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Description</dt>
                <dd className="mt-1 text-sm leading-6 text-slate-700">{record.description}</dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="actor-info-title" className="rounded-xl border border-slate-100 p-4">
            <h3 className="text-sm font-semibold text-slate-900" id="actor-info-title">
              Fictional Admin/User
            </h3>
            <dl className="mt-4 space-y-3">
              <div>
                <dt className="text-xs text-slate-500">Display name</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">{record.actor.name}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Demo identity</dt>
                <dd className="mt-1 break-all text-sm text-slate-800">{record.actor.id}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Role</dt>
                <dd className="mt-1 text-sm text-slate-800">{record.actor.role}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Related record ID</dt>
                <dd className="mt-1 break-all text-sm text-slate-800">
                  {record.relatedRecordId ?? 'No related record'}
                </dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="timestamp-info-title" className="rounded-xl border border-slate-100 p-4">
            <h3 className="text-sm font-semibold text-slate-900" id="timestamp-info-title">
              Timestamp
            </h3>
            <p className="mt-2 text-sm font-medium text-slate-800">{formatAuditTimestamp(record.occurredAt)}</p>
            <p className="mt-1 text-xs text-slate-500">Displayed in Asia/Kolkata</p>
          </section>

          <section aria-labelledby="demo-metadata-title" className="rounded-xl border border-blue-100 bg-blue-50/60 p-4">
            <h3 className="text-sm font-semibold text-slate-900" id="demo-metadata-title">
              Demonstration metadata
            </h3>
            <dl className="mt-3 space-y-2">
              <div>
                <dt className="text-xs text-slate-500">Demo reference</dt>
                <dd className="mt-0.5 break-all text-xs font-medium text-slate-800">
                  {record.metadata.demonstrationReference}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Source</dt>
                <dd className="mt-0.5 text-xs text-slate-800">{record.metadata.source}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Persistence</dt>
                <dd className="mt-0.5 text-xs text-slate-800">{record.metadata.persistence}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Effect</dt>
                <dd className="mt-0.5 text-xs leading-5 text-slate-800">{record.metadata.effect}</dd>
              </div>
            </dl>
          </section>
        </div>

        <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900">
          This is a fictional demonstration record, not evidence of an actual Admin action. No tracking, persistence, or backend logging occurred.
        </p>
      </section>
    </div>
  )
}

function AuditLogs() {
  const [search, setSearch] = useState('')
  const [moduleFilter, setModuleFilter] = useState<ModuleFilter>('All')
  const [actionTypeFilter, setActionTypeFilter] = useState<ActionTypeFilter>('All')
  const [adminUserFilter, setAdminUserFilter] = useState('All')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [pageSize, setPageSize] = useState(5)
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedRecord, setSelectedRecord] = useState<AdminAuditLogRecord | null>(null)
  const isDateRangeValid = !dateFrom || !dateTo || dateFrom <= dateTo
  const now = new Date()
  const todayKey = getIndiaDateKey(now)
  const recentStartKey = getIndiaDateKeyDaysAgo(6, now)

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('en-IN')

    return adminAuditLogRecords
      .filter((record) => {
        if (!isDateRangeValid) {
          return false
        }

        const activityDate = getIndiaDateKey(record.occurredAt)
        const matchesSearch = !query
          || record.id.toLocaleLowerCase('en-IN').includes(query)
          || record.actor.name.toLocaleLowerCase('en-IN').includes(query)
        const matchesModule = moduleFilter === 'All' || record.module === moduleFilter
        const matchesActionType = actionTypeFilter === 'All' || record.actionType === actionTypeFilter
        const matchesAdminUser = adminUserFilter === 'All' || record.actor.id === adminUserFilter
        const matchesDateFrom = !dateFrom || activityDate >= dateFrom
        const matchesDateTo = !dateTo || activityDate <= dateTo

        return matchesSearch
          && matchesModule
          && matchesActionType
          && matchesAdminUser
          && matchesDateFrom
          && matchesDateTo
      })
      .sort((left, right) => right.occurredAt.localeCompare(left.occurredAt))
  }, [
    actionTypeFilter,
    adminUserFilter,
    dateFrom,
    dateTo,
    isDateRangeValid,
    moduleFilter,
    search,
  ])

  const totalActivities = filteredRecords.length
  const todayActivities = filteredRecords.filter(
    (record) => getIndiaDateKey(record.occurredAt) === todayKey,
  ).length
  const adminActions = filteredRecords.filter((record) => record.activityType === 'Admin Action').length
  const recentActivities = filteredRecords.filter((record) => {
    const activityDate = getIndiaDateKey(record.occurredAt)
    return activityDate >= recentStartKey && activityDate <= todayKey
  }).length
  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / pageSize))
  const pageStartIndex = (currentPage - 1) * pageSize
  const visibleRecords = filteredRecords.slice(pageStartIndex, pageStartIndex + pageSize)
  const firstVisibleRecord = filteredRecords.length === 0 ? 0 : pageStartIndex + 1
  const lastVisibleRecord = Math.min(pageStartIndex + pageSize, filteredRecords.length)
  const hasFilters = Boolean(
    search
      || moduleFilter !== 'All'
      || actionTypeFilter !== 'All'
      || adminUserFilter !== 'All'
      || dateFrom
      || dateTo,
  )

  function clearFilters() {
    setSearch('')
    setModuleFilter('All')
    setActionTypeFilter('All')
    setAdminUserFilter('All')
    setDateFrom('')
    setDateTo('')
    setCurrentPage(1)
  }

  function exportCsv() {
    const headers = [
      'Record Classification',
      'Log ID',
      'Admin/User',
      'Demo User ID',
      'Fictional Role',
      'Action',
      'Action Type',
      'Module',
      'Description',
      'Related Record ID',
      'Date/Time (Asia/Kolkata)',
      'Activity Type',
      'Demonstration Reference',
      'Data Source',
      'Persistence',
      'Effect',
    ]
    const rows = filteredRecords.map((record) => [
      'DEMONSTRATION DATA ONLY',
      record.id,
      record.actor.name,
      record.actor.id,
      record.actor.role,
      record.action,
      record.actionType,
      record.module,
      record.description,
      record.relatedRecordId ?? 'No related record',
      record.occurredAt,
      record.activityType,
      record.metadata.demonstrationReference,
      record.metadata.source,
      record.metadata.persistence,
      record.metadata.effect,
    ])
    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCsv).join(','))
      .join('\r\n')
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `parkease-audit-logs-demo-${todayKey}.csv`
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 0)
  }

  const columns: DataTableColumn<AdminAuditLogRecord>[] = [
    {
      key: 'id',
      header: 'Log ID',
      render: (record) => (
        <div>
          <p className="whitespace-nowrap font-semibold text-slate-800">{record.id}</p>
          <p className="mt-1 text-[10px] font-medium uppercase tracking-wide text-blue-600">Demo record</p>
        </div>
      ),
    },
    {
      key: 'actor',
      header: 'Admin/User',
      render: (record) => (
        <div>
          <p className="whitespace-nowrap font-medium text-slate-700">{record.actor.name}</p>
          <p className="text-[10px] text-slate-400">{record.actor.id}</p>
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (record) => <span className="whitespace-nowrap">{record.action}</span>,
    },
    {
      key: 'module',
      header: 'Module',
      render: (record) => <span className="whitespace-nowrap">{record.module}</span>,
    },
    {
      key: 'description',
      header: 'Description',
      render: (record) => <span className="block min-w-56 max-w-sm leading-5">{record.description}</span>,
    },
    {
      key: 'relatedRecordId',
      header: 'Related Record ID',
      render: (record) => (
        <span className="whitespace-nowrap font-mono text-[11px]">
          {record.relatedRecordId ?? '—'}
        </span>
      ),
    },
    {
      key: 'occurredAt',
      header: 'Date and Time',
      render: (record) => <span className="whitespace-nowrap">{formatAuditTimestamp(record.occurredAt)}</span>,
    },
    {
      key: 'activityType',
      header: 'Activity Type',
      render: (record) => <ActivityTypeBadge activityType={record.activityType} />,
    },
    {
      key: 'details',
      header: 'Details',
      headerClassName: 'text-right',
      cellClassName: 'text-right',
      render: (record) => (
        <button
          aria-label={`View details for ${record.id}`}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600"
          onClick={() => setSelectedRecord(record)}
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
      title: 'Total Activities',
      value: totalActivities.toLocaleString('en-IN'),
      description: 'Matching fictional demonstration records',
      icon: ClipboardList,
      tone: 'blue' as const,
    },
    {
      title: "Today's Activities",
      value: todayActivities.toLocaleString('en-IN'),
      description: `Asia/Kolkata · ${formatDateKey(todayKey)}`,
      icon: CalendarDays,
      tone: 'indigo' as const,
    },
    {
      title: 'Admin Actions',
      value: adminActions.toLocaleString('en-IN'),
      description: 'Explicitly classified demo Admin actions',
      icon: ShieldCheck,
      tone: 'purple' as const,
    },
    {
      title: 'Recent Activities',
      value: recentActivities.toLocaleString('en-IN'),
      description: `Last 7 calendar days · ${formatDateKey(recentStartKey)}–${formatDateKey(todayKey)}`,
      icon: Activity,
      tone: 'emerald' as const,
    },
  ]

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-6">
      <section className="min-w-0">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-blue-100 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700">
            DEMONSTRATION DATA ONLY
          </span>
          <span className="text-xs text-slate-500">{adminAuditLogRecords.length} fictional records</span>
        </div>
        <h2 className="text-2xl font-semibold tracking-tight text-[#0F172A] sm:text-[28px]">
          Audit Logs
        </h2>
        <p className="mt-1.5 text-sm leading-6 text-[#64748B]">
          Fictional activity examples for interface demonstration. This page does not track, store, or report real Admin actions.
        </p>
        <p className="mt-1 text-xs text-slate-500">{ADMIN_AUDIT_DEMO_DATASET_NAME}</p>
      </section>

      <aside
        aria-label="Audit log demonstration definitions"
        className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-950"
      >
        <p className="font-semibold">Demonstration definitions, not official platform policies</p>
        <p className="mt-1">
          “Today” uses the Asia/Kolkata calendar date; “Recent” means the last seven calendar days including today;
          “Admin Actions” counts only records classified as “Admin Action”. These fictional records do not indicate
          that any action occurred.
        </p>
      </aside>

      <section
        aria-label="Audit log filters"
        className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-sm sm:p-5"
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <label className="relative block min-w-0">
            <span className="mb-1.5 block text-xs font-medium text-slate-600">Search by Log ID or Admin name</span>
            <Search aria-hidden="true" className="absolute left-3 top-[34px] text-slate-400" size={16} />
            <input
              aria-label="Search audit logs"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              onChange={(event) => {
                setSearch(event.target.value)
                setCurrentPage(1)
              }}
              placeholder="DEMO-LOG or Demo Admin..."
              type="search"
              value={search}
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-600">Filter by module</span>
            <select
              aria-label="Filter by module"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              onChange={(event) => {
                setModuleFilter(event.target.value as ModuleFilter)
                setCurrentPage(1)
              }}
              value={moduleFilter}
            >
              <option value="All">All modules</option>
              {moduleOptions.map((module) => <option key={module} value={module}>{module}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-600">Filter by action type</span>
            <select
              aria-label="Filter by action type"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              onChange={(event) => {
                setActionTypeFilter(event.target.value as ActionTypeFilter)
                setCurrentPage(1)
              }}
              value={actionTypeFilter}
            >
              <option value="All">All action types</option>
              {actionTypeOptions.map((actionType) => (
                <option key={actionType} value={actionType}>{actionType}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-600">Activity date from</span>
            <input
              aria-label="Activity date from"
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
            <span className="mb-1.5 block text-xs font-medium text-slate-600">Activity date through</span>
            <input
              aria-label="Activity date through"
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
            <span className="mb-1.5 block text-xs font-medium text-slate-600">Filter by Admin user</span>
            <select
              aria-label="Filter by Admin user"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              onChange={(event) => {
                setAdminUserFilter(event.target.value)
                setCurrentPage(1)
              }}
              value={adminUserFilter}
            >
              <option value="All">All demo users</option>
              {adminUserOptions.map((actor) => (
                <option key={actor.id} value={actor.id}>{actor.name}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="flex items-center gap-1.5 text-xs text-slate-500">
            <Filter aria-hidden="true" size={14} />
            Date filters use the event timestamp in Asia/Kolkata.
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
              disabled={filteredRecords.length === 0}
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
        aria-label="Audit log summary"
        className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-4"
      >
        {summaryCards.map((card) => <StatCard key={card.title} {...card} />)}
      </section>

      <section className="min-w-0 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-[#0F172A]">Audit Log Demonstration Records</h3>
            <p className="mt-1 text-xs leading-5 text-[#64748B]">
              Showing {firstVisibleRecord}–{lastVisibleRecord} of {filteredRecords.length} matching fictional records
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-600">
            <Users aria-hidden="true" size={13} />
            Fictional actors only
          </span>
        </div>

        <DataTable
          caption="Fictional Admin audit log demonstration records"
          columns={columns}
          emptyMessage="No demonstration activity records match your search and filters."
          getRowKey={(record) => record.id}
          rows={visibleRecords}
          tableClassName="w-full min-w-[1350px] border-collapse text-left"
        />

        <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex items-center gap-2 text-xs text-slate-500">
            Rows
            <select
              aria-label="Audit logs per page"
              className="h-8 rounded-md border border-slate-200 bg-white px-2 text-xs text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              onChange={(event) => {
                setPageSize(Number(event.target.value))
                setCurrentPage(1)
              }}
              value={pageSize}
            >
              {pageSizeOptions.map((size) => <option key={size} value={size}>{size}</option>)}
            </select>
          </label>
          <nav aria-label="Audit logs pagination" className="flex items-center justify-end gap-2">
            <button
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              disabled={currentPage <= 1 || filteredRecords.length === 0}
              onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              type="button"
            >
              Previous
            </button>
            <span className="min-w-20 text-center text-xs text-slate-500">
              Page {currentPage} of {totalPages}
            </span>
            <button
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              disabled={currentPage >= totalPages || filteredRecords.length === 0}
              onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
              type="button"
            >
              Next
            </button>
          </nav>
        </div>
      </section>

      {selectedRecord && (
        <ActivityDetails record={selectedRecord} onClose={() => setSelectedRecord(null)} />
      )}
    </div>
  )
}

export default AuditLogs