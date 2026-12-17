import { useMemo, useState } from 'react'
import { BadgeCheck, Eye, Search, UserRoundCog } from 'lucide-react'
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

type OwnerStatusFilter = 'All' | AdminOwnerVerificationStatus

const ownerStatusFilters: OwnerStatusFilter[] = ['All', 'Verified', 'Pending', 'Rejected']

const ownerStatusStyles: Record<AdminOwnerVerificationStatus, string> = {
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

function OwnerDetails({
  owner,
  onClose,
}: {
  owner: AdminOwnerRecord
  onClose: () => void
}) {
  return (
    <Modal
      closeLabel="Close parking owner details"
      eyebrow="Parking owner details"
      onClose={onClose}
      open
      size="lg"
      title={owner.name}
    >
      <dl className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs text-slate-500">Owner ID</dt>
            <dd className="mt-1 text-sm font-medium text-slate-800">{owner.id}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Verification status</dt>
            <dd className="mt-1">
              <StatusBadge className={ownerStatusStyles[owner.verificationStatus]} size="regular">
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
            <dt className="text-xs text-slate-500">Joined</dt>
            <dd className="mt-1 text-sm font-medium text-slate-800">
              {dateFormatter.format(new Date(`${owner.registeredAt}T00:00:00Z`))}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Properties</dt>
            <dd className="mt-1 text-sm font-medium text-slate-800">{owner.properties.length}</dd>
          </div>
      </dl>
        <section className="mt-5 border-t border-slate-100 pt-4">
          <h3 className="text-sm font-semibold text-slate-800">Property information</h3>
          {owner.properties.length > 0 ? (
            <ul className="mt-3 space-y-2">
              {owner.properties.map((property) => (
                <li className="rounded-lg border border-slate-100 p-3" key={property.name}>
                  <p className="text-sm font-medium text-slate-800">{property.name}</p>
                  <p className="mt-1 text-xs text-slate-500">{property.location}</p>
                  <p className="mt-1 text-xs text-slate-500">{property.status}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-slate-500">No properties listed.</p>
          )}
        </section>
    </Modal>
  )
}

function ManageOwners() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<OwnerStatusFilter>('All')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)
  const [selectedOwner, setSelectedOwner] = useState<AdminOwnerRecord | null>(null)

  const owners = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()

    return adminOwnerRecords.filter((owner) => {
      const searchableValues = [
        owner.name,
        owner.email,
        owner.phone,
        owner.id,
        ...owner.properties.flatMap((property) => [property.name, property.location]),
      ]
      const matchesSearch = !query
        || searchableValues.some((value) => value.toLocaleLowerCase().includes(query))
      const matchesStatus = statusFilter === 'All'
        || owner.verificationStatus === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [search, statusFilter])

  const totalPages = Math.max(1, Math.ceil(owners.length / pageSize))
  const safeCurrentPage = Math.min(currentPage, totalPages)

  const columns: DataTableColumn<AdminOwnerRecord>[] = [
    {
      key: 'owner',
      header: 'Parking Owner',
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
        <span className="block max-w-56 truncate" title={owner.email}>{owner.email}</span>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      sortValue: (owner) => owner.phone,
      render: (owner) => <span className="whitespace-nowrap">{owner.phone}</span>,
    },
    {
      key: 'properties',
      header: 'Properties',
      sortValue: (owner) => owner.properties[0]?.name ?? '',
      render: (owner) => {
        const [firstProperty, ...otherProperties] = owner.properties

        return (
          <div className="max-w-48">
            {firstProperty ? (
              <>
                <p className="truncate font-medium text-slate-700" title={firstProperty.name}>
                  {firstProperty.name}
                </p>
                {otherProperties.length > 0 && (
                  <p className="mt-1 text-[11px] text-slate-400">
                    +{otherProperties.length} more
                  </p>
                )}
              </>
            ) : (
              <span className="text-slate-400">No properties</span>
            )}
          </div>
        )
      },
    },
    {
      key: 'verification',
      header: 'Verification',
      sortValue: (owner) => owner.verificationStatus,
      render: (owner) => (
        <StatusBadge className={ownerStatusStyles[owner.verificationStatus]}>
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
        <button
          aria-label={`View ${owner.name} details`}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-semibold text-blue-600 transition hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600"
          onClick={() => setSelectedOwner(owner)}
          type="button"
        >
          <Eye aria-hidden="true" size={14} />
          View
        </button>
      ),
    },
  ]

  const { sortedRows, sortState, toggleSort } = useTableSorting(
    owners,
    columns,
    () => setCurrentPage(1),
  )
  const visibleOwners = sortedRows.slice((safeCurrentPage - 1) * pageSize, safeCurrentPage * pageSize)

  const verifiedCount = adminOwnerRecords.filter(
    (owner) => owner.verificationStatus === 'Verified',
  ).length

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-6">
      <section className="min-w-0">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-700">
          <UserRoundCog aria-hidden="true" size={13} />
          Demo Data
        </span>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#0F172A] sm:text-[28px]">
          Parking Owners
        </h2>
        <p className="mt-1.5 text-sm leading-6 text-[#64748B]">
          Review owner accounts, listed properties, and verification status.
        </p>
      </section>

      <section aria-label="Parking owner summary" className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3">
        <StatCard
          description={`${verifiedCount} verified accounts`}
          icon={UserRoundCog}
          title="Total Parking Owners"
          tone="indigo"
          value={adminOwnerRecords.length.toLocaleString('en-US')}
        />
      </section>

      <section className="min-w-0 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-[#0F172A]">Owner Records</h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                <BadgeCheck aria-hidden="true" size={12} />
                Verified: {verifiedCount}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#64748B]">
              {owners.length} {owners.length === 1 ? 'owner' : 'owners'} shown
            </p>
          </div>
          <div className="flex flex-col gap-2 min-[480px]:flex-row">
            <label className="relative min-w-0 flex-1">
              <span className="sr-only">Search parking owners</span>
              <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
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
              <span className="sr-only">Filter owners by verification status</span>
              <select
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 min-[480px]:w-40"
                onChange={(event) => {
                  const filter = ownerStatusFilters.find(
                    (option) => option === event.currentTarget.value,
                  )
                  if (filter) {
                    setStatusFilter(filter)
                    setCurrentPage(1)
                  }
                }}
                value={statusFilter}
              >
                {ownerStatusFilters.map((filter) => (
                  <option key={filter} value={filter}>
                    {filter === 'All' ? 'All statuses' : filter}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
        <DataTable
          caption="Admin parking owner records"
          columns={columns}
          emptyMessage="No parking owners match your search and verification filters."
          getRowKey={(owner) => owner.id}
          onSortChange={toggleSort}
          rows={visibleOwners}
          sortState={sortState}
        />
        <Pagination
          ariaLabel="Parking owner records pagination"
          currentPage={safeCurrentPage}
          onPageChange={setCurrentPage}
          onRecordsPerPageChange={(value) => {
            setPageSize(value)
            setCurrentPage(1)
          }}
          recordsPerPage={pageSize}
          totalRecords={owners.length}
        />
      </section>

      {selectedOwner && (
        <OwnerDetails
          onClose={() => setSelectedOwner(null)}
          owner={selectedOwner}
        />
      )}
    </div>
  )
}

export default ManageOwners