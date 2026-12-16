import {
  ArrowRight,
  Building2,
  CalendarCheck,
  CalendarDays,
  Car,
  CircleCheck,
  Clock3,
  IndianRupee,
  Info,
  ParkingSquare,
  Plus,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import StatCard from '../../components/common/StatCard'
import OccupancyChart from '../../components/owner/OccupancyChart'
import PropertyOverview from '../../components/owner/PropertyOverview'
import RecentBookings from '../../components/owner/RecentBookings'
import RevenueChart from '../../components/owner/RevenueChart'
import {
  demoFinancialRecords,
  demoOwner,
  mockParkingProperties,
} from '../../data/mockData'
import { calculateOwnerEarnings } from '../../utils/financials'
import { formatCurrency } from '../../utils/formatCurrency'
import { formatDate, getIndiaDateKey } from '../../utils/formatDate'

function Dashboard() {
  const propertyTotals = mockParkingProperties.reduce(
    (totals, property) => ({
      totalSpaces: totals.totalSpaces + property.totalSpaces,
      availableSpaces: totals.availableSpaces + property.availableSpaces,
      occupiedSpaces: totals.occupiedSpaces + property.occupiedSpaces,
      reservedSpaces: totals.reservedSpaces + property.reservedSpaces,
    }),
    { totalSpaces: 0, availableSpaces: 0, occupiedSpaces: 0, reservedSpaces: 0 },
  )
  const todayKey = getIndiaDateKey(new Date())
  const todayEstimatedEarnings = demoFinancialRecords
    .filter((record) => getIndiaDateKey(record.occurredAt) === todayKey)
    .reduce(
      (total, record) => total + calculateOwnerEarnings(
        record.grossBookingValue,
        record.refundAmount,
      ).ownerEarnings,
      0,
    )
  const statistics = [
    {
      title: 'Total Properties',
      value: String(mockParkingProperties.length),
      description: 'Active parking locations',
      icon: Building2,
      tone: 'blue' as const,
    },
    {
      title: 'Total Parking Spaces',
      value: String(propertyTotals.totalSpaces),
      description: 'Capacity across all properties',
      icon: ParkingSquare,
      tone: 'indigo' as const,
    },
    {
      title: 'Available Spaces',
      value: String(propertyTotals.availableSpaces),
      description: 'Ready for new bookings',
      icon: CircleCheck,
      tone: 'green' as const,
    },
    {
      title: 'Occupied Spaces',
      value: String(propertyTotals.occupiedSpaces),
      description: 'Currently in use',
      icon: Car,
      tone: 'orange' as const,
    },
    {
      title: 'Reserved Spaces',
      value: String(propertyTotals.reservedSpaces),
      description: 'Held for upcoming arrivals',
      icon: CalendarCheck,
      tone: 'purple' as const,
    },
    {
      title: "Today's Estimated Earnings",
      value: formatCurrency(todayEstimatedEarnings),
      description: 'Net of commission and refunds',
      icon: IndianRupee,
      tone: 'emerald' as const,
    },
  ]
  const quickActions = [
    {
      label: 'Add Parking',
      description: 'List a new location',
      path: '/owner/properties/add',
      icon: Plus,
    },
    {
      label: 'Manage Properties',
      description: 'Review your locations',
      path: '/owner/properties',
      icon: Building2,
    },
    {
      label: 'Update Availability',
      description: 'Adjust space availability',
      path: '/owner/availability',
      icon: CalendarDays,
    },
    {
      label: 'View Bookings',
      description: 'Review reservations',
      path: '/owner/bookings',
      icon: Clock3,
    },
  ]

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-700">
              <Info aria-hidden="true" size={13} />
              Demo Data
            </span>
            <span className="text-xs text-slate-500">
              {formatDate(new Date(), {
                day: 'numeric',
                month: 'long',
                weekday: 'long',
                year: 'numeric',
              })}
            </span>
          </div>
          <h2 className="text-2xl font-semibold tracking-tight text-[#0F172A] sm:text-[28px]">
            Welcome back, {demoOwner.name}
          </h2>
          <p className="mt-1.5 text-sm leading-6 text-[#64748B]">
            Here&apos;s what&apos;s happening with your parking spaces today.
          </p>
        </div>
        <Link
          className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 self-start rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:self-center"
          to="/owner/properties/add"
        >
          <Plus aria-hidden="true" size={17} />
          Add Parking
        </Link>
      </section>

      <section
        aria-label="Parking and earnings statistics"
        className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3"
      >
        {statistics.map((statistic) => (
          <StatCard key={statistic.title} {...statistic} />
        ))}
      </section>

      <section
        aria-label="Earnings and parking occupancy"
        className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.8fr)_minmax(290px,1fr)]"
      >
        <RevenueChart />
        <OccupancyChart
          availableSpaces={propertyTotals.availableSpaces}
          occupiedSpaces={propertyTotals.occupiedSpaces}
          reservedSpaces={propertyTotals.reservedSpaces}
        />
      </section>

      <RecentBookings />
      <PropertyOverview />

      <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-[#0F172A]">Quick Actions</h2>
          <p className="mt-1 text-xs text-[#64748B]">Jump to a common owner task</p>
        </div>
        <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-4">
          {quickActions.map((action) => {
            const Icon = action.icon

            return (
              <Link
                className="group flex min-w-0 items-center gap-3 rounded-lg border border-slate-200 p-3.5 transition hover:border-blue-200 hover:bg-blue-50/50"
                key={action.path}
                to={action.path}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition group-hover:bg-blue-100">
                  <Icon aria-hidden="true" size={19} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-slate-800">{action.label}</span>
                  <span className="mt-0.5 block truncate text-xs text-slate-500">{action.description}</span>
                </span>
                <ArrowRight
                  aria-hidden="true"
                  className="shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-blue-600"
                  size={16}
                />
              </Link>
            )
          })}
        </div>
      </section>
    </div>
  )
}

export default Dashboard