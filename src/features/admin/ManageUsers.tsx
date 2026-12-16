import { useMemo, useState } from 'react'
import { Eye, Search, Users } from 'lucide-react'
import type { DataTableColumn } from '../../components/common/DataTable'
import DataTable from '../../components/common/DataTable'
import StatCard from '../../components/common/StatCard'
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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <section
        aria-labelledby="customer-details-title"
        aria-modal="true"
        className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-xl sm:p-6"
        role="dialog"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-blue-600">
              Customer details
            </p>
            <h2 className="mt-1 text-xl font-semibold text-slate-900" id="customer-details-title">
              {customer.name}
            </h2>
          </div>
          <button
            aria-label="Close customer details"
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600"
            onClick={onClose}
            type="button"
          >
            Close
          </button>
        </div>
        <dl className="mt-5 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs text-slate-500">Customer ID</dt>
            <dd className="mt-1 text-sm font-medium text-slate-800">{customer.id}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Status</dt>
            <dd className="mt-1">
              <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${customerStatusStyles[customer.status]}`}>
                {customer.status}
              </span>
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
      </section>
    </div>
  )
}

function ManageUsers() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<CustomerStatusFilter>('All')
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

  const columns: DataTableColumn<AdminCustomerRecord>[] = [
    {
      key: 'customer',
      header: 'Customer',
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
      render: (customer) => (
        <span className="block max-w-56 truncate" title={customer.email}>{customer.email}</span>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (customer) => <span className="whitespace-nowrap">{customer.phone}</span>,
    },
    {
      key: 'registered',
      header: 'Registered',
      render: (customer) => (
        <span className="whitespace-nowrap">
          {dateFormatter.format(new Date(`${customer.registeredAt}T00:00:00Z`))}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (customer) => (
        <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ${customerStatusStyles[customer.status]}`}>
          {customer.status}
        </span>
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
                onChange={(event) => setSearch(event.currentTarget.value)}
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
          rows={customers}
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