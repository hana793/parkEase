import { useMemo, useState } from 'react'
import { Eye, Search, Users } from 'lucide-react'
import type { DataTableColumn } from '../../components/common/DataTable'
import DataTable from '../../components/common/DataTable'
import Modal from '../../components/common/Modal'
import Pagination from '../../components/common/Pagination'
import StatusBadge from '../../components/common/StatusBadge'
import StatCard from '../../components/common/StatCard'
import { useTableSorting } from '../../components/common/useTableSorting'
import {
  adminCustomerRecords,
  type AdminCustomerRecord,
  type AdminCustomerStatus,
} from '../../data/adminMockData'

type CustomerStatusFilter = 'All' | AdminCustomerStatus

const customerStatusFilters: CustomerStatusFilter[] = ['All', 'Active', 'Inactive']

const customerStatusStyles: Record<AdminCustomerStatus, string> = {
  Active: 'bg-emerald-50 text-emerald-700 ring-emerald-600/10',
  Inactive: 'bg-slate-100 text-slate-600 ring-slate-500/10',
}

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

function CustomerDetails({
  customer,
  onClose,
}: {
  customer: AdminCustomerRecord
  onClose: () => void
}) {
  return (
    <Modal
      closeLabel="Close customer details"
      eyebrow="Customer details"
      onClose={onClose}
      open
      size="lg"
      title={customer.name}
    >
      <dl className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs text-slate-500">Customer ID</dt>
            <dd className="mt-1 text-sm font-medium text-slate-800">{customer.id}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Status</dt>
            <dd className="mt-1">
              <StatusBadge className={customerStatusStyles[customer.status]} size="regular">
                {customer.status}
              </StatusBadge>
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs text-slate-500">Email</dt>
            <dd className="mt-1 break-all text-sm font-medium text-slate-800">{customer.email}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Phone</dt>
            <dd className="mt-1 text-sm font-medium text-slate-800">{customer.phone}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Registration date</dt>
            <dd className="mt-1 text-sm font-medium text-slate-800">
              {dateFormatter.format(new Date(`${customer.registeredAt}T00:00:00Z`))}
            </dd>
          </div>
      </dl>
    </Modal>
  )
}

function ManageUsers() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<CustomerStatusFilter>('All')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)
  const [selectedCustomer, setSelectedCustomer] = useState<AdminCustomerRecord | null>(null)

  const customers = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()

    return adminCustomerRecords.filter((customer) => {
      const matchesSearch = !query
        || [customer.name, customer.email, customer.phone, customer.id]
          .some((value) => value.toLocaleLowerCase().includes(query))
      const matchesStatus = statusFilter === 'All' || customer.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [search, statusFilter])

  const totalPages = Math.max(1, Math.ceil(customers.length / pageSize))
  const safeCurrentPage = Math.min(currentPage, totalPages)

  const columns: DataTableColumn<AdminCustomerRecord>[] = [
    {
      key: 'customer',
      header: 'Customer',
      sortValue: (customer) => customer.name,
      render: (customer) => (
        <div>
          <p className="font-semibold text-slate-800">{customer.name}</p>
          <p className="mt-1 text-[11px] text-slate-400">{customer.id}</p>
        </div>
      ),
    },
    {
      key: 'email',
      header: 'Email',
      sortValue: (customer) => customer.email,
      render: (customer) => (
        <span className="block max-w-56 truncate" title={customer.email}>{customer.email}</span>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      sortValue: (customer) => customer.phone,
      render: (customer) => <span className="whitespace-nowrap">{customer.phone}</span>,
    },
    {
      key: 'registered',
      header: 'Registered',
      sortType: 'date',
      sortValue: (customer) => customer.registeredAt,
      render: (customer) => (
        <span className="whitespace-nowrap">
          {dateFormatter.format(new Date(`${customer.registeredAt}T00:00:00Z`))}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortValue: (customer) => customer.status,
      render: (customer) => (
        <StatusBadge className={customerStatusStyles[customer.status]}>
          {customer.status}
        </StatusBadge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      headerClassName: 'text-right',
      cellClassName: 'text-right',
      render: (customer) => (
        <button
          aria-label={`View ${customer.name} details`}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-semibold text-blue-600 transition hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600"
          onClick={() => setSelectedCustomer(customer)}
          type="button"
        >
          <Eye aria-hidden="true" size={14} />
          View
        </button>
      ),
    },
  ]

  const { sortedRows, sortState, toggleSort } = useTableSorting(
    customers,
    columns,
    () => setCurrentPage(1),
  )
  const visibleCustomers = sortedRows.slice((safeCurrentPage - 1) * pageSize, safeCurrentPage * pageSize)

  const activeCount = adminCustomerRecords.filter((customer) => customer.status === 'Active').length

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-6">
      <section className="min-w-0">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-700">
          <Users aria-hidden="true" size={13} />
          Demo Data
        </span>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#0F172A] sm:text-[28px]">
          Customers
        </h2>
        <p className="mt-1.5 text-sm leading-6 text-[#64748B]">
          Review and search customer accounts across ParkEase.
        </p>
      </section>

      <section aria-label="Customer summary" className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3">
        <StatCard
          description={`${activeCount} active accounts`}
          icon={Users}
          title="Total Customers"
          tone="blue"
          value={adminCustomerRecords.length.toLocaleString('en-US')}
        />
      </section>

      <section className="min-w-0 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3 className="text-base font-semibold text-[#0F172A]">Customer Records</h3>
            <p className="mt-1 text-xs text-[#64748B]">
              {customers.length} {customers.length === 1 ? 'customer' : 'customers'} shown
            </p>
          </div>
          <div className="flex flex-col gap-2 min-[480px]:flex-row">
            <label className="relative min-w-0 flex-1">
              <span className="sr-only">Search customers</span>
              <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 min-[480px]:w-64"
                onChange={(event) => {
                  setSearch(event.currentTarget.value)
                  setCurrentPage(1)
                }}
                placeholder="Search name, email, phone..."
                type="search"
                value={search}
              />
            </label>
            <label>
              <span className="sr-only">Filter customers by status</span>
              <select
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 min-[480px]:w-36"
                onChange={(event) => {
                  const filter = customerStatusFilters.find(
                    (option) => option === event.currentTarget.value,
                  )
                  if (filter) {
                    setStatusFilter(filter)
                    setCurrentPage(1)
                  }
                }}
                value={statusFilter}
              >
                {customerStatusFilters.map((filter) => (
                  <option key={filter} value={filter}>
                    {filter === 'All' ? 'All statuses' : filter}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
        <DataTable
          caption="Admin customer records"
          columns={columns}
          emptyMessage="No customers match your search and status filters."
          getRowKey={(customer) => customer.id}
          onSortChange={toggleSort}
          rows={visibleCustomers}
          sortState={sortState}
        />
        <Pagination
          ariaLabel="Customer records pagination"
          currentPage={safeCurrentPage}
          onPageChange={setCurrentPage}
          onRecordsPerPageChange={(value) => {
            setPageSize(value)
            setCurrentPage(1)
          }}
          recordsPerPage={pageSize}
          totalRecords={customers.length}
        />
      </section>

      {selectedCustomer && (
        <CustomerDetails
          customer={selectedCustomer}
          onClose={() => setSelectedCustomer(null)}
        />
      )}
    </div>
  )
}

export default ManageUsers