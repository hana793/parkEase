import { useMemo, useState } from 'react'
import {
  BadgeCheck,
  Building2,
  Check,
  Clock3,
  Eye,
  FileText,
  Search,
  Users,
  X,
  XCircle,
} from 'lucide-react'
import type { DataTableColumn } from '../../components/common/DataTable'
import DataTable from '../../components/common/DataTable'
import Modal from '../../components/common/Modal'
import Pagination from '../../components/common/Pagination'
import StatusBadge from '../../components/common/StatusBadge'
import StatCard from '../../components/common/StatCard'
import { useTableSorting } from '../../components/common/useTableSorting'
import {
  adminOwnerRecords,
  type AdminOwnerRecord,
  type AdminOwnerVerificationStatus,
} from '../../data/adminMockData'

type VerificationStatusFilter = 'All' | AdminOwnerVerificationStatus
type VerificationPanel = 'details' | 'documents' | null

const verificationStatusFilters: VerificationStatusFilter[] = [
  'All',
  'Pending',
  'Verified',
  'Rejected',
]

const verificationStatusStyles: Record<AdminOwnerVerificationStatus, string> = {
  Verified: 'bg-emerald-50 text-emerald-700 ring-emerald-600/10',
  Pending: 'bg-amber-50 text-amber-700 ring-amber-600/10',
  Rejected: 'bg-red-50 text-red-700 ring-red-600/10',
}

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

function formatDate(date: string): string {
  return dateFormatter.format(new Date(`${date}T00:00:00Z`))
}

interface VerificationDialogProps {
  owner: AdminOwnerRecord
  panel: Exclude<VerificationPanel, null>
  onClose: () => void
  onOpenDocuments: () => void
  onBackToDetails: () => void
  onDecision: (status: Extract<AdminOwnerVerificationStatus, 'Verified' | 'Rejected'>) => void
}

function VerificationDialog({
  owner,
  panel,
  onClose,
  onOpenDocuments,
  onBackToDetails,
  onDecision,
}: VerificationDialogProps) {
  const isDocumentPanel = panel === 'documents'

  return (
    <Modal
      closeLabel="Close verification details"
      eyebrow={isDocumentPanel ? 'Document review' : 'Owner verification'}
      onClose={onClose}
      open
      size="2xl"
      title={owner.name}
    >
        {isDocumentPanel ? (
          <section aria-label="Submitted verification documents" className="mt-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-800">Submitted documents</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Submission date: {formatDate(owner.verificationSubmittedAt)}
                </p>
              </div>
              <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-amber-700">
                Demonstration records
              </span>
            </div>
            {owner.verificationDocuments.length > 0 ? (
              <ul className="mt-4 space-y-3">
                {owner.verificationDocuments.map((document) => (
                  <li
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4"
                    key={document.id}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                        <FileText aria-hidden="true" size={19} />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-800">
                          {document.name}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {document.documentType} · Submitted {formatDate(document.submittedAt)}
                        </p>
                      </div>
                    </div>
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ${
                      document.reviewStatus === 'Reviewed'
                        ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/10'
                        : 'bg-amber-50 text-amber-700 ring-amber-600/10'
                    }`}>
                      {document.reviewStatus}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 rounded-lg border border-dashed border-slate-200 p-5 text-center text-sm text-slate-500">
                No verification documents are available in this demo record.
              </p>
            )}
            <p className="mt-4 text-xs leading-5 text-slate-500">
              These are sample document records only. No real files are attached or reviewed.
            </p>
            <button
              className="mt-5 rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600"
              onClick={onBackToDetails}
              type="button"
            >
              Back to owner details
            </button>
          </section>
        ) : (
          <>
            <dl className="mt-5 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs text-slate-500">Owner ID</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">{owner.id}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Verification status</dt>
                <dd className="mt-1">
                  <StatusBadge className={verificationStatusStyles[owner.verificationStatus]} size="regular">
                    {owner.verificationStatus}
                  </StatusBadge>
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs text-slate-500">Email</dt>
                <dd className="mt-1 break-all text-sm font-medium text-slate-800">{owner.email}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Phone</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">{owner.phone}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Property</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">
                  {owner.properties[0]?.name ?? 'No property listed'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Submitted</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">
                  {formatDate(owner.verificationSubmittedAt)}
                </dd>
              </div>
            </dl>
            <section className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-800">Verification documents</h3>
                <p className="mt-1 text-xs text-slate-500">
                  {owner.verificationDocuments.length} sample document
                  {owner.verificationDocuments.length === 1 ? '' : 's'} submitted
                </p>
              </div>
              <button
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600"
                onClick={onOpenDocuments}
                type="button"
              >
                <FileText aria-hidden="true" size={16} />
                Review documents
              </button>
            </section>
            {owner.verificationStatus === 'Pending' ? (
              <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3.5 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-600"
                  onClick={() => onDecision('Rejected')}
                  type="button"
                >
                  <X aria-hidden="true" size={16} />
                  Reject application
                </button>
                <button
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                  onClick={() => onDecision('Verified')}
                  type="button"
                >
                  <Check aria-hidden="true" size={16} />
                  Approve owner
                </button>
              </div>
            ) : (
              <p className="mt-5 border-t border-slate-100 pt-4 text-xs text-slate-500">
                This application has already been {owner.verificationStatus.toLocaleLowerCase()}.
              </p>
            )}
          </>
        )}
    </Modal>
  )
}

function OwnerVerification() {
  const [owners, setOwners] = useState<AdminOwnerRecord[]>(adminOwnerRecords)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<VerificationStatusFilter>('All')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)
  const [selectedOwnerId, setSelectedOwnerId] = useState<string | null>(null)
  const [openPanel, setOpenPanel] = useState<VerificationPanel>(null)
  const [actionNotice, setActionNotice] = useState('')

  const verificationRecords = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()

    return owners.filter((owner) => {
      const searchableValues = [
        owner.name,
        owner.email,
        owner.phone,
        owner.id,
        ...owner.properties.map((property) => property.name),
      ]
      const matchesSearch = !query
        || searchableValues.some((value) => value.toLocaleLowerCase().includes(query))
      const matchesStatus = statusFilter === 'All'
        || owner.verificationStatus === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [owners, search, statusFilter])

  const totalPages = Math.max(1, Math.ceil(verificationRecords.length / pageSize))
  const safeCurrentPage = Math.min(currentPage, totalPages)

  const selectedOwner = owners.find((owner) => owner.id === selectedOwnerId) ?? null
  const pendingCount = owners.filter((owner) => owner.verificationStatus === 'Pending').length
  const verifiedCount = owners.filter((owner) => owner.verificationStatus === 'Verified').length
  const rejectedCount = owners.filter((owner) => owner.verificationStatus === 'Rejected').length

  function showPanel(owner: AdminOwnerRecord, panel: Exclude<VerificationPanel, null>) {
    setSelectedOwnerId(owner.id)
    setOpenPanel(panel)
  }

  function closePanel() {
    setOpenPanel(null)
    setSelectedOwnerId(null)
  }

  function updateVerificationStatus(
    owner: AdminOwnerRecord,
    status: Extract<AdminOwnerVerificationStatus, 'Verified' | 'Rejected'>,
  ) {
    setOwners((currentOwners) => currentOwners.map((currentOwner) => (
      currentOwner.id === owner.id
        ? { ...currentOwner, verificationStatus: status }
        : currentOwner
    )))
    setActionNotice(
      `${owner.name} marked ${status.toLocaleLowerCase()} in this demonstration.`,
    )
    closePanel()
  }

  const columns: DataTableColumn<AdminOwnerRecord>[] = [
    {
      key: 'owner',
      header: 'Owner Name',
      sortValue: (owner) => owner.name,
      render: (owner) => (
        <div>
          <p className="font-semibold text-slate-800">{owner.name}</p>
          <p className="mt-1 text-[11px] text-slate-400">{owner.id}</p>
        </div>
      ),
    },
    {
      key: 'email',
      header: 'Email',
      sortValue: (owner) => owner.email,
      render: (owner) => (
        <span className="block max-w-48 truncate" title={owner.email}>{owner.email}</span>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      sortValue: (owner) => owner.phone,
      render: (owner) => <span className="whitespace-nowrap">{owner.phone}</span>,
    },
    {
      key: 'property',
      header: 'Property Name',
      sortValue: (owner) => owner.properties[0]?.name ?? '',
      render: (owner) => (
        <span className="block max-w-44 truncate" title={owner.properties[0]?.name ?? 'No property listed'}>
          {owner.properties[0]?.name ?? 'No property listed'}
        </span>
      ),
    },
    {
      key: 'submissionDate',
      header: 'Submission Date',
      sortType: 'date',
      sortValue: (owner) => owner.verificationSubmittedAt,
      render: (owner) => (
        <span className="whitespace-nowrap">{formatDate(owner.verificationSubmittedAt)}</span>
      ),
    },
    {
      key: 'status',
      header: 'Verification Status',
      sortValue: (owner) => owner.verificationStatus,
      render: (owner) => (
        <StatusBadge className={verificationStatusStyles[owner.verificationStatus]}>
          {owner.verificationStatus}
        </StatusBadge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      headerClassName: 'text-right',
      cellClassName: 'text-right',
      render: (owner) => (
        <div className="flex items-center justify-end gap-1">
          <button
            aria-label={`View ${owner.name} details`}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 font-semibold text-blue-600 transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600"
            onClick={() => showPanel(owner, 'details')}
            type="button"
          >
            <Eye aria-hidden="true" size={14} />
            View
          </button>
          {owner.verificationStatus === 'Pending' && (
            <>
              <button
                aria-label={`Approve ${owner.name}`}
                className="rounded-lg p-1.5 text-emerald-700 transition hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-600"
                onClick={() => updateVerificationStatus(owner, 'Verified')}
                title="Approve owner"
                type="button"
              >
                <Check aria-hidden="true" size={16} />
              </button>
              <button
                aria-label={`Reject ${owner.name}`}
                className="rounded-lg p-1.5 text-red-700 transition hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-600"
                onClick={() => updateVerificationStatus(owner, 'Rejected')}
                title="Reject application"
                type="button"
              >
                <X aria-hidden="true" size={16} />
              </button>
            </>
          )}
        </div>
      ),
    },
  ]

  const { sortedRows, sortState, toggleSort } = useTableSorting(
    verificationRecords,
    columns,
    () => setCurrentPage(1),
  )
  const visibleVerificationRecords = sortedRows.slice(
    (safeCurrentPage - 1) * pageSize,
    safeCurrentPage * pageSize,
  )

  const summaryCards = [
    {
      title: 'Total Owners',
      value: owners.length,
      description: 'Owner accounts in this demo',
      icon: Users,
      tone: 'blue' as const,
    },
    {
      title: 'Pending Verification',
      value: pendingCount,
      description: 'Applications awaiting review',
      icon: Clock3,
      tone: 'orange' as const,
    },
    {
      title: 'Verified Owners',
      value: verifiedCount,
      description: 'Applications approved',
      icon: BadgeCheck,
      tone: 'green' as const,
    },
    {
      title: 'Rejected Applications',
      value: rejectedCount,
      description: 'Applications declined',
      icon: XCircle,
      tone: 'purple' as const,
    },
  ]

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-6">
      <section className="min-w-0">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-700">
          <BadgeCheck aria-hidden="true" size={13} />
          Demo Data
        </span>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#0F172A] sm:text-[28px]">
          Owner Verification
        </h2>
        <p className="mt-1.5 text-sm leading-6 text-[#64748B]">
          Review submitted owner information and demonstration documents.
        </p>
      </section>

      {actionNotice && (
        <p
          aria-live="polite"
          className="rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-800"
          role="status"
        >
          {actionNotice} No real verification action was performed.
        </p>
      )}

      <section
        aria-label="Owner verification summary"
        className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-4"
      >
        {summaryCards.map((card) => (
          <StatCard
            description={card.description}
            icon={card.icon}
            key={card.title}
            title={card.title}
            tone={card.tone}
            value={card.value.toLocaleString('en-US')}
          />
        ))}
      </section>

      <section className="min-w-0 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-[#0F172A]">Verification Records</h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                <Building2 aria-hidden="true" size={12} />
                Sample owners
              </span>
            </div>
            <p className="mt-1 text-xs text-[#64748B]">
              {verificationRecords.length}{' '}
              {verificationRecords.length === 1 ? 'record' : 'records'} shown
            </p>
          </div>
          <div className="flex flex-col gap-2 min-[480px]:flex-row">
            <label className="relative min-w-0 flex-1">
              <span className="sr-only">Search verification records</span>
              <Search
                aria-hidden="true"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={16}
              />
              <input
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 min-[480px]:w-64"
                onChange={(event) => {
                  setSearch(event.currentTarget.value)
                  setCurrentPage(1)
                }}
                placeholder="Search owner or property..."
                type="search"
                value={search}
              />
            </label>
            <label>
              <span className="sr-only">Filter verification records by status</span>
              <select
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 min-[480px]:w-44"
                onChange={(event) => {
                  const filter = verificationStatusFilters.find(
                    (option) => option === event.currentTarget.value,
                  )
                  if (filter) {
                    setStatusFilter(filter)
                    setCurrentPage(1)
                  }
                }}
                value={statusFilter}
              >
                {verificationStatusFilters.map((filter) => (
                  <option key={filter} value={filter}>
                    {filter === 'All' ? 'All statuses' : filter}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
        <DataTable
          caption="Admin owner verification records"
          columns={columns}
          emptyMessage="No verification records match your search and status filters."
          getRowKey={(owner) => owner.id}
          onSortChange={toggleSort}
          rows={visibleVerificationRecords}
          sortState={sortState}
          tableClassName="w-full min-w-[1120px] border-collapse text-left"
        />
        <Pagination
          ariaLabel="Owner verification records pagination"
          currentPage={safeCurrentPage}
          onPageChange={setCurrentPage}
          onRecordsPerPageChange={(value) => {
            setPageSize(value)
            setCurrentPage(1)
          }}
          recordsPerPage={pageSize}
          totalRecords={verificationRecords.length}
        />
      </section>

      {selectedOwner && openPanel && (
        <VerificationDialog
          onBackToDetails={() => setOpenPanel('details')}
          onClose={closePanel}
          onDecision={(status) => updateVerificationStatus(selectedOwner, status)}
          onOpenDocuments={() => setOpenPanel('documents')}
          owner={selectedOwner}
          panel={openPanel}
        />
      )}
    </div>
  )
}

export default OwnerVerification
