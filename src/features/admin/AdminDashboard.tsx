import {
  BadgeCheck,
  Building2,
  CalendarCheck2,
  CircleDollarSign,
  CreditCard,
  MessageSquareWarning,
  UserRound,
  UserRoundCog,
  Users,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import StatCard from '../../components/common/StatCard'

interface BookingStatisticsDay {
  day: string
  completed: number
  active: number
  cancelled: number
}

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const summaryCards = [
  {
    title: 'Total Users',
    value: '24,580',
    description: '12.8% increase this month',
    icon: Users,
    tone: 'blue' as const,
  },
  {
    title: 'Total Owners',
    value: '1,248',
    description: '8.4% increase this month',
    icon: UserRoundCog,
    tone: 'indigo' as const,
  },
  {
    title: 'Total Properties',
    value: '3,672',
    description: '6.2% increase this month',
    icon: Building2,
    tone: 'green' as const,
  },
  {
    title: 'Total Bookings',
    value: '18,429',
    description: '14.3% increase this month',
    icon: CalendarCheck2,
    tone: 'purple' as const,
  },
  {
    title: 'Total Revenue',
    value: currencyFormatter.format(4286500),
    description: '11.6% increase this month',
    icon: CircleDollarSign,
    tone: 'emerald' as const,
  },
]

const bookingStatistics: BookingStatisticsDay[] = [
  { day: 'Mon', completed: 126, active: 38, cancelled: 9 },
  { day: 'Tue', completed: 148, active: 42, cancelled: 12 },
  { day: 'Wed', completed: 137, active: 46, cancelled: 8 },
  { day: 'Thu', completed: 169, active: 51, cancelled: 14 },
  { day: 'Fri', completed: 185, active: 57, cancelled: 11 },
  { day: 'Sat', completed: 211, active: 64, cancelled: 17 },
  { day: 'Sun', completed: 193, active: 59, cancelled: 13 },
]

type BookingStatus = 'Confirmed' | 'Pending' | 'Completed'

const bookingStatusStyles: Record<BookingStatus, string> = {
  Confirmed: 'bg-blue-50 text-blue-700 ring-blue-600/10',
  Pending: 'bg-amber-50 text-amber-700 ring-amber-600/10',
  Completed: 'bg-emerald-50 text-emerald-700 ring-emerald-600/10',
}

const recentBookings: Array<{
  id: string
  customer: string
  property: string
  date: string
  amount: number
  status: BookingStatus
}> = [
  {
    id: 'BK-10482',
    customer: 'Avery Johnson',
    property: 'Central Plaza Garage',
    date: '15 Dec, 10:30 AM',
    amount: 480,
    status: 'Confirmed',
  },
  {
    id: 'BK-10481',
    customer: 'Morgan Lee',
    property: 'Riverside Parking',
    date: '15 Dec, 10:12 AM',
    amount: 320,
    status: 'Completed',
  },
  {
    id: 'BK-10480',
    customer: 'Jordan Patel',
    property: 'Market Street Lot',
    date: '15 Dec, 9:48 AM',
    amount: 600,
    status: 'Pending',
  },
  {
    id: 'BK-10479',
    customer: 'Taylor Chen',
    property: 'Northgate Business Park',
    date: '15 Dec, 9:20 AM',
    amount: 250,
    status: 'Confirmed',
  },
  {
    id: 'BK-10478',
    customer: 'Casey Williams',
    property: 'Central Plaza Garage',
    date: '15 Dec, 8:56 AM',
    amount: 400,
    status: 'Completed',
  },
]

interface RecentActivity {
  title: string
  description: string
  time: string
  icon: LucideIcon
  iconStyle: string
}

const recentActivities: RecentActivity[] = [
  {
    title: 'Owner verification submitted',
    description: 'Olivia Martinez submitted identity documents.',
    time: '5 minutes ago',
    icon: BadgeCheck,
    iconStyle: 'bg-blue-50 text-blue-600',
  },
  {
    title: 'New property listed',
    description: 'Riverside Parking is awaiting approval.',
    time: '18 minutes ago',
    icon: Building2,
    iconStyle: 'bg-indigo-50 text-indigo-600',
  },
  {
    title: 'Payment processed',
    description: 'A settlement of ₹18,400 was completed.',
    time: '42 minutes ago',
    icon: CreditCard,
    iconStyle: 'bg-emerald-50 text-emerald-600',
  },
  {
    title: 'Customer complaint received',
    description: 'A new complaint is ready for review.',
    time: '1 hour ago',
    icon: MessageSquareWarning,
    iconStyle: 'bg-amber-50 text-amber-600',
  },
  {
    title: 'New customer registered',
    description: 'Sam Rivera joined ParkEase.',
    time: '2 hours ago',
    icon: UserRound,
    iconStyle: 'bg-violet-50 text-violet-600',
  },
]

function BookingStatistics() {
  const totalBookings = bookingStatistics.reduce(
    (total, day) => total + day.completed + day.active + day.cancelled,
    0,
  )

  return (
    <section
      aria-labelledby="booking-statistics-title"
      className="min-w-0 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[#0F172A]" id="booking-statistics-title">
            Booking Statistics
          </h2>
          <p className="mt-1 text-xs leading-5 text-[#64748B]">
            Booking status breakdown over the last 7 days
          </p>
        </div>
        <div className="text-right">
          <p className="text-xl font-semibold tracking-tight text-[#0F172A]">
            {totalBookings.toLocaleString('en-IN')}
          </p>
          <p className="text-xs text-[#64748B]">Bookings this week</p>
        </div>
      </div>

      <div
        aria-label="Daily completed, active and cancelled bookings"
        className="mt-5 h-[260px] w-full min-w-0 sm:h-[290px]"
      >
        <ResponsiveContainer height="100%" minWidth={0} width="100%">
          <BarChart data={bookingStatistics} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
            <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 5" vertical={false} />
            <XAxis
              axisLine={false}
              dataKey="day"
              tick={{ fill: '#94A3B8', fontSize: 11 }}
              tickLine={false}
              tickMargin={10}
            />
            <YAxis
              allowDecimals={false}
              axisLine={false}
              tick={{ fill: '#94A3B8', fontSize: 11 }}
              tickLine={false}
              tickMargin={8}
              width={42}
            />
            <Tooltip
              contentStyle={{
                border: '1px solid #E2E8F0',
                borderRadius: '10px',
                boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
                fontSize: '12px',
              }}
              cursor={{ fill: '#F8FAFC' }}
            />
            <Legend
              align="left"
              iconType="circle"
              verticalAlign="bottom"
              wrapperStyle={{ fontSize: '11px', paddingTop: '12px' }}
            />
            <Bar dataKey="completed" fill="#2563EB" name="Completed" stackId="bookings" />
            <Bar dataKey="active" fill="#38BDF8" name="Active" stackId="bookings" />
            <Bar
              dataKey="cancelled"
              fill="#FCA5A5"
              name="Cancelled"
              radius={[4, 4, 0, 0]}
              stackId="bookings"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}

function RecentBookingsTable() {
  return (
    <section
      aria-labelledby="recent-bookings-title"
      className="min-w-0 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold text-[#0F172A]" id="recent-bookings-title">
              Recent Bookings
            </h2>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">
              Sample data
            </span>
          </div>
          <p className="mt-1 text-xs text-[#64748B]">
            Latest reservations across the platform
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-left">
          <caption className="sr-only">Recent ParkEase bookings</caption>
          <thead>
            <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              <th className="pb-3 pr-4" scope="col">Booking ID</th>
              <th className="pb-3 pr-4" scope="col">Customer</th>
              <th className="pb-3 pr-4" scope="col">Property</th>
              <th className="pb-3 pr-4" scope="col">Date</th>
              <th className="pb-3 pr-4 text-right" scope="col">Amount</th>
              <th className="pb-3 text-right" scope="col">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {recentBookings.map((booking) => (
              <tr className="text-xs text-slate-600" key={booking.id}>
                <td className="whitespace-nowrap py-3.5 pr-4 font-semibold text-slate-800">
                  {booking.id}
                </td>
                <td className="whitespace-nowrap py-3.5 pr-4 font-medium text-slate-700">
                  {booking.customer}
                </td>
                <td className="max-w-52 truncate py-3.5 pr-4" title={booking.property}>
                  {booking.property}
                </td>
                <td className="whitespace-nowrap py-3.5 pr-4">{booking.date}</td>
                <td className="whitespace-nowrap py-3.5 pr-4 text-right font-semibold text-slate-800">
                  {currencyFormatter.format(booking.amount)}
                </td>
                <td className="py-3.5 text-right">
                  <span
                    className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ${bookingStatusStyles[booking.status]}`}
                  >
                    {booking.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function RecentActivities() {
  return (
    <section
      aria-labelledby="recent-activities-title"
      className="min-w-0 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="mb-4">
        <h2 className="text-base font-semibold text-[#0F172A]" id="recent-activities-title">
          Recent Activities
        </h2>
        <p className="mt-1 text-xs leading-5 text-[#64748B]">
          Latest updates from across ParkEase
        </p>
      </div>

      <ul className="divide-y divide-slate-100">
        {recentActivities.map(({ title, description, time, icon: Icon, iconStyle }) => (
          <li className="flex gap-3 py-3.5 first:pt-1 last:pb-1" key={title}>
            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${iconStyle}`}>
              <Icon aria-hidden="true" size={17} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold leading-5 text-slate-800">{title}</p>
              <p className="mt-0.5 text-xs leading-5 text-slate-500">{description}</p>
              <p className="mt-1 text-[11px] text-slate-400">{time}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

function AdminDashboard() {
  const currentDate = new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'long',
    weekday: 'long',
    year: 'numeric',
  }).format(new Date())

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-6">
      <section className="min-w-0">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-blue-100 bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-700">
            Demo Data
          </span>
          <span className="text-xs text-slate-500">{currentDate}</span>
        </div>
        <h2 className="text-2xl font-semibold tracking-tight text-[#0F172A] sm:text-[28px]">
          Platform Overview
        </h2>
        <p className="mt-1.5 text-sm leading-6 text-[#64748B]">
          A snapshot of ParkEase users, operations, and revenue.
        </p>
      </section>

      <section
        aria-label="Platform summary"
        className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5"
      >
        {summaryCards.map((card) => (
          <StatCard key={card.title} {...card} />
        ))}
      </section>

      <section
        aria-label="Booking statistics and recent activities"
        className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,0.9fr)]"
      >
        <BookingStatistics />
        <RecentActivities />
      </section>

      <RecentBookingsTable />
    </div>
  )
}

export default AdminDashboard