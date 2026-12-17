import { useMemo, useState } from 'react'
import {
  BadgeCheck,
  Building2,
  Check,
  Clock3,
  Eye,
  MapPin,
  Search,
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
  adminPropertyApprovalRecords,
  type AdminPropertyApprovalRecord,
  type AdminPropertyApprovalStatus,
} from '../../data/adminMockData'
import { formatCurrency } from '../../utils/formatCurrency'

type PropertyStatusFilter = 'All' | AdminPropertyApprovalStatus

const propertyStatusFilters: PropertyStatusFilter[] = [
  'All',
  'PENDING_APPROVAL',
  'APPROVED',
  'REJECTED',
]

const propertyStatusLabels: Record<AdminPropertyApprovalStatus, string> = {
  PENDING_APPROVAL: 'Pending Approval',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
}

const propertyStatusStyles: Record<AdminPropertyApprovalStatus, string> = {
  PENDING_APPROVAL: 'bg-amber-50 text-amber-700 ring-amber-600/10',
  APPROVED: 'bg-emerald-50 text-emerald-700 ring-emerald-600/10',
  REJECTED: 'bg-red-50 text-red-700 ring-red-600/10',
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

function getOwner(property: AdminPropertyApprovalRecord) {
  return adminOwnerRecords.find((owner) => owner.id === property.ownerId)
}

function getPropertyLocation(property: AdminPropertyApprovalRecord): string {
  const { area, city } = property.data.location

  return `${area}, ${city}`
}

interface PropertyDetailsProps {
  property: AdminPropertyApprovalRecord
  onClose: () => void
  onDecision: (status: Extract<AdminPropertyApprovalStatus, 'APPROVED' | 'REJECTED'>) => void
}

function PropertyDetails({ property, onClose, onDecision }: PropertyDetailsProps) {
  const { basic, location, capacity, amenities, operatingHours } = property.data
  const owner = getOwner(property)

  return (
    <Modal
      closeLabel="Close property details"
      eyebrow="Property approval details"
      onClose={onClose}
      open
      size="4xl"
      title={(
        <span className="flex flex-col gap-0.5">
          <span>{basic.name}</span>
          <span className="text-xs font-normal text-slate-500">{property.id}</span>
        </span>
      )}
    >
        <div className="grid gap-5 lg:grid-cols-2">
          <section aria-labelledby="property-information-title" className="min-w-0">
            <h3 className="text-sm font-semibold text-slate-900" id="property-information-title">
              Property information
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">{basic.description}</p>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-xs text-slate-500">Category</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">{basic.category}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Parking structure</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">{basic.structureType}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Vehicle type</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">{basic.vehicleType}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Approval status</dt>
                <dd className="mt-1">
                  <StatusBadge className={propertyStatusStyles[property.status]} size="regular">
                    {propertyStatusLabels[property.status]}
                  </StatusBadge>
                </dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="owner-information-title" className="min-w-0">
            <h3 className="text-sm font-semibold text-slate-900" id="owner-information-title">
              Owner information
            </h3>
            <dl className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-xs text-slate-500">Owner name</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">
                  {owner?.name ?? 'Owner record unavailable'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Owner ID</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">{property.ownerId}</dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs text-slate-500">Email</dt>
                <dd className="mt-1 break-all text-sm font-medium text-slate-800">
                  {owner?.email ?? basic.contactEmail}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Phone</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">
                  {owner?.phone ?? basic.contactMobile}
                </dd>
              </div>
            </dl>
          </section>
        </div>

        <section aria-labelledby="property-address-title" className="mt-5 border-t border-slate-100 pt-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900" id="property-address-title">
            <MapPin aria-hidden="true" className="text-blue-600" size={17} />
            Complete address
          </h3>
          <address className="mt-2 not-italic text-sm leading-6 text-slate-600">
            {[location.addressLine1, location.addressLine2, location.area]
              .filter(Boolean)
              .join(', ')}
            <br />
            {location.city}, {location.district}, {location.state} {location.pinCode}, {location.country}
            <br />
            Landmark: {location.landmark}
          </address>
          <p className="mt-2 text-xs leading-5 text-slate-500">
            Entrance: {location.entranceInstructions}
          </p>
        </section>

        <div className="mt-5 grid gap-5 border-t border-slate-100 pt-5 lg:grid-cols-2">
          <section aria-labelledby="capacity-pricing-title" className="min-w-0">
            <h3 className="text-sm font-semibold text-slate-900" id="capacity-pricing-title">
              Capacity and pricing
            </h3>
            <dl className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-xs text-slate-500">Total spaces</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">
                  {capacity.totalPhysicalSpaces}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Spaces allocated for booking</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">
                  {capacity.allocatedSpaces}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Hourly price</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">
                  {formatCurrency(Number(capacity.hourlyPrice))}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Daily price</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">
                  {formatCurrency(Number(capacity.dailyPrice))}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Booking duration</dt>
                <dd className="mt-1 text-sm font-medium text-slate-800">
                  {capacity.minimumBookingHours}–{capacity.maximumBookingHours} hours
                </dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="amenities-title" className="min-w-0">
            <h3 className="text-sm font-semibold text-slate-900" id="amenities-title">
              Available amenities
            </h3>
            {amenities.length > 0 ? (
              <ul className="mt-3 flex flex-wrap gap-2">
                {amenities.map((amenity) => (
                  <li
                    className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-600"
                    key={amenity}
                  >
                    {amenity}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-slate-500">No amenities listed.</p>
            )}
          </section>
        </div>

        <section aria-labelledby="operating-hours-title" className="mt-5 border-t border-slate-100 pt-5">
          <h3 className="text-sm font-semibold text-slate-900" id="operating-hours-title">
            Operating hours
          </h3>
          {operatingHours.open24Hours ? (
            <p className="mt-2 text-sm text-slate-700">Open 24 hours</p>
          ) : (
            <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {operatingHours.schedule.map((day) => (
                <li className="flex justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2 text-xs" key={day.day}>
                  <span className="font-medium text-slate-700">{day.day}</span>
                  <span className="text-slate-500">
                    {day.isOpen ? `${day.openingTime}–${day.closingTime}` : 'Closed'}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-xs leading-5 text-slate-500">{operatingHours.parkingRules}</p>
          <p className="mt-1 text-xs text-slate-500">
            Vehicle height: {operatingHours.maximumVehicleHeight} · {operatingHours.vehicleRestrictions}
          </p>
        </section>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <p className="text-xs text-slate-500">
            Submitted {formatDate(property.submittedAt)} · Demonstration review only
          </p>
          {property.status === 'PENDING_APPROVAL' && (
            <div className="flex flex-wrap justify-end gap-2">
              <button
                className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3.5 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-600"
                onClick={() => onDecision('REJECTED')}
                type="button"
              >
                <X aria-hidden="true" size={16} />
                Reject
              </button>
              <button
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                onClick={() => onDecision('APPROVED')}
                type="button"
              >
                <Check aria-hidden="true" size={16} />
                Approve
              </button>
            </div>
          )}
        </div>
    </Modal>
  )
}

function PropertyApproval() {
  const [properties, setProperties] = useState<AdminPropertyApprovalRecord[]>(
    adminPropertyApprovalRecords,
  )
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<PropertyStatusFilter>('All')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null)
  const [actionNotice, setActionNotice] = useState('')

  const filteredProperties = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()

    return properties.filter((property) => {
      const ownerName = getOwner(property)?.name ?? ''
      const searchableValues = [
        property.data.basic.name,
        ownerName,
        getPropertyLocation(property),
      ]
      const matchesSearch = !query
        || searchableValues.some((value) => value.toLocaleLowerCase().includes(query))
      const matchesStatus = statusFilter === 'All' || property.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [properties, search, statusFilter])

  const totalPages = Math.max(1, Math.ceil(filteredProperties.length / pageSize))
  const safeCurrentPage = Math.min(currentPage, totalPages)

  const selectedProperty = properties.find((property) => property.id === selectedPropertyId) ?? null
  const pendingCount = properties.filter((property) => property.status === 'PENDING_APPROVAL').length
  const approvedCount = properties.filter((property) => property.status === 'APPROVED').length
  const rejectedCount = properties.filter((property) => property.status === 'REJECTED').length

  function closeDetails() {
    setSelectedPropertyId(null)
  }

  function updateApprovalStatus(
    property: AdminPropertyApprovalRecord,
    status: Extract<AdminPropertyApprovalStatus, 'APPROVED' | 'REJECTED'>,
  ) {
    setProperties((currentProperties) => currentProperties.map((currentProperty) => (
      currentProperty.id === property.id
        ? { ...currentProperty, status }
        : currentProperty
    )))
    setActionNotice(
      `${property.data.basic.name} marked ${propertyStatusLabels[status].toLocaleLowerCase()} in this demonstration. No real approval action was performed.`,
    )
    closeDetails()
  }

  const columns: DataTableColumn<AdminPropertyApprovalRecord>[] = [
    {
      key: 'id',
      header: 'Property ID',
      sortValue: (property) => property.id,
      render: (property) => (
        <span className="whitespace-nowrap font-semibold text-slate-800">{property.id}</span>
      ),
    },
    {
      key: 'name',
      header: 'Property Name',
      sortValue: (property) => property.data.basic.name,
      render: (property) => (
        <span className="block max-w-48 truncate font-medium text-slate-800" title={property.data.basic.name}>
          {property.data.basic.name}
        </span>
      ),
    },
    {
      key: 'owner',
      header: 'Owner Name',
      sortValue: (property) => getOwner(property)?.name ?? '',
      render: (property) => (
        <span className="whitespace-nowrap">{getOwner(property)?.name ?? 'Owner unavailable'}</span>
      ),
    },
    {
      key: 'location',
      header: 'Location',
      sortValue: (property) => getPropertyLocation(property),
      render: (property) => (
        <span className="block max-w-40 truncate" title={getPropertyLocation(property)}>
          {getPropertyLocation(property)}
        </span>
      ),
    },
    {
      key: 'capacity',
      header: 'Capacity',
      sortType: 'number',
      sortValue: (property) => Number(property.data.capacity.totalPhysicalSpaces),
      render: (property) => (
        <span className="whitespace-nowrap">
          {property.data.capacity.totalPhysicalSpaces} spaces
        </span>
      ),
    },
    {
      key: 'pricing',
      header: 'Pricing',
      sortType: 'currency',
      sortValue: (property) => Number(property.data.capacity.hourlyPrice),
      render: (property) => (
        <span className="whitespace-nowrap">
          {formatCurrency(Number(property.data.capacity.hourlyPrice))}/hr
        </span>
      ),
    },
    {
      key: 'submitted',
      header: 'Submission Date',
      sortType: 'date',
      sortValue: (property) => property.submittedAt,
      render: (property) => (
        <span className="whitespace-nowrap">{formatDate(property.submittedAt)}</span>
      ),
    },
    {
      key: 'status',
      header: 'Approval Status',
      sortValue: (property) => propertyStatusLabels[property.status],
      render: (property) => (
        <StatusBadge className={propertyStatusStyles[property.status]}>
          {propertyStatusLabels[property.status]}
        </StatusBadge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      headerClassName: 'text-right',
      cellClassName: 'text-right',
      render: (property) => (
        <div className="flex items-center justify-end gap-1">
          <button
            aria-label={`View ${property.data.basic.name} details`}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 font-semibold text-blue-600 transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600"
            onClick={() => setSelectedPropertyId(property.id)}
            type="button"
          >
            <Eye aria-hidden="true" size={14} />
            View
          </button>
          {property.status === 'PENDING_APPROVAL' && (
            <>
              <button
                aria-label={`Approve ${property.data.basic.name}`}
                className="rounded-lg p-1.5 text-emerald-700 transition hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-600"
                onClick={() => updateApprovalStatus(property, 'APPROVED')}
                title="Approve property"
                type="button"
              >
                <Check aria-hidden="true" size={16} />
              </button>
              <button
                aria-label={`Reject ${property.data.basic.name}`}
                className="rounded-lg p-1.5 text-red-700 transition hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-600"
                onClick={() => updateApprovalStatus(property, 'REJECTED')}
                title="Reject property"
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
    filteredProperties,
    columns,
    () => setCurrentPage(1),
  )
  const visibleProperties = sortedRows.slice(
    (safeCurrentPage - 1) * pageSize,
    safeCurrentPage * pageSize,
  )

  const summaryCards = [
    {
      title: 'Total Properties',
      value: properties.length,
      description: 'Property applications in this demo',
      icon: Building2,
      tone: 'blue' as const,
    },
    {
      title: 'Pending Approval',
      value: pendingCount,
      description: 'Applications awaiting review',
      icon: Clock3,
      tone: 'orange' as const,
    },
    {
      title: 'Approved Properties',
      value: approvedCount,
      description: 'Applications approved',
      icon: BadgeCheck,
      tone: 'green' as const,
    },
    {
      title: 'Rejected Properties',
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
          <Building2 aria-hidden="true" size={13} />
          Demo Data
        </span>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#0F172A] sm:text-[28px]">
          Property Approval
        </h2>
        <p className="mt-1.5 text-sm leading-6 text-[#64748B]">
          Review property details and manage demonstration approval statuses.
        </p>
      </section>

      {actionNotice && (
        <p
          aria-live="polite"
          className="rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-800"
          role="status"
        >
          {actionNotice}
        </p>
      )}

      <section
        aria-label="Property approval summary"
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
            <h3 className="text-base font-semibold text-[#0F172A]">Property Records</h3>
            <p className="mt-1 text-xs text-[#64748B]">
              {filteredProperties.length}{' '}
              {filteredProperties.length === 1 ? 'property' : 'properties'} shown
            </p>
          </div>
          <div className="flex flex-col gap-2 min-[480px]:flex-row">
            <label className="relative min-w-0 flex-1">
              <span className="sr-only">Search properties</span>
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
                placeholder="Search property, owner, location..."
                type="search"
                value={search}
              />
            </label>
            <label>
              <span className="sr-only">Filter properties by approval status</span>
              <select
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 min-[480px]:w-48"
                onChange={(event) => {
                  const filter = propertyStatusFilters.find(
                    (option) => option === event.currentTarget.value,
                  )
                  if (filter) {
                    setStatusFilter(filter)
                    setCurrentPage(1)
                  }
                }}
                value={statusFilter}
              >
                {propertyStatusFilters.map((filter) => (
                  <option key={filter} value={filter}>
                    {filter === 'All' ? 'All statuses' : propertyStatusLabels[filter]}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
        <DataTable
          caption="Admin property approval records"
          columns={columns}
          emptyMessage="No properties match your search and status filters."
          getRowKey={(property) => property.id}
          onSortChange={toggleSort}
          rows={visibleProperties}
          sortState={sortState}
          tableClassName="w-full min-w-[1280px] border-collapse text-left"
        />
        <Pagination
          ariaLabel="Property approval records pagination"
          currentPage={safeCurrentPage}
          onPageChange={setCurrentPage}
          onRecordsPerPageChange={(value) => {
            setPageSize(value)
            setCurrentPage(1)
          }}
          recordsPerPage={pageSize}
          totalRecords={filteredProperties.length}
        />
      </section>

      {selectedProperty && (
        <PropertyDetails
          onClose={closeDetails}
          onDecision={(status) => updateApprovalStatus(selectedProperty, status)}
          property={selectedProperty}
        />
      )}
    </div>
  )
}

export default PropertyApproval