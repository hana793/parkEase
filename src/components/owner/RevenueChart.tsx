import { useMemo, useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { EarningsHistoryRecord } from '../../types/owner.types'
import { demoEarningsHistory } from '../../data/mockData'
import { calculateOwnerEarnings } from '../../utils/financials'
import { formatCompactCurrency, formatCurrency } from '../../utils/formatCurrency'
import { formatDate, getIndiaDateKey, getIndiaDateKeyDaysAgo } from '../../utils/formatDate'

type EarningsPeriod = '7d' | '30d' | '12m'

interface ChartPoint {
  key: string
  label: string
  ownerEarnings: number
}

const periods: Array<{ value: EarningsPeriod; label: string }> = [
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
  { value: '12m', label: 'Last 12 Months' },
]

function getMonthKeyMonthsAgo(monthsAgo: number): string {
  const [year, month] = getIndiaDateKey(new Date()).split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1 - monthsAgo, 1))

  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`
}

function earningsForRecord(record: EarningsHistoryRecord): number {
  return calculateOwnerEarnings(record.grossBookingValue, record.refundAmount).ownerEarnings
}

function getChartData(period: EarningsPeriod): ChartPoint[] {
  const keys = period === '7d'
    ? Array.from({ length: 7 }, (_, index) => getIndiaDateKeyDaysAgo(6 - index))
    : period === '30d'
      ? Array.from({ length: 30 }, (_, index) => getIndiaDateKeyDaysAgo(29 - index))
      : Array.from({ length: 12 }, (_, index) => getMonthKeyMonthsAgo(11 - index))
  const earningsByKey = new Map<string, number>()

  for (const record of demoEarningsHistory) {
    const dateKey = getIndiaDateKey(record.recordedAt)
    const key = period === '12m' ? dateKey.slice(0, 7) : dateKey

    if (keys.includes(key)) {
      earningsByKey.set(key, (earningsByKey.get(key) ?? 0) + earningsForRecord(record))
    }
  }

  return keys.map((key) => {
    const dateForLabel = period === '12m'
      ? `${key}-01T12:00:00+05:30`
      : `${key}T12:00:00+05:30`

    return {
      key,
      label: period === '12m'
        ? formatDate(dateForLabel, { month: 'short', year: '2-digit' })
        : formatDate(dateForLabel, { day: 'numeric', month: 'short' }),
      ownerEarnings: earningsByKey.get(key) ?? 0,
    }
  })
}

function RevenueChart() {
  const [period, setPeriod] = useState<EarningsPeriod>('7d')
  const chartData = useMemo(() => getChartData(period), [period])
  const totalEstimatedEarnings = chartData.reduce((total, point) => total + point.ownerEarnings, 0)
  const activePeriodLabel = periods.find((item) => item.value === period)?.label ?? 'Last 7 Days'

  return (
    <section className="min-w-0 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-[#0F172A]">Earnings Overview</h2>
          <p className="mt-1 text-xs leading-5 text-[#64748B]">
            Estimated owner earnings after 10% commission and refunds
          </p>
        </div>
        <div
          aria-label="Earnings chart time period"
          className="flex w-fit max-w-full flex-wrap gap-1 rounded-lg bg-slate-100 p-1"
          role="group"
        >
          {periods.map((item) => (
            <button
              aria-pressed={period === item.value}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                period === item.value
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              key={item.value}
              onClick={() => setPeriod(item.value)}
              type="button"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 flex items-end justify-between gap-3">
        <div>
          <p className="text-xs text-[#64748B]">Estimated earnings · {activePeriodLabel}</p>
          <p className="mt-1 text-xl font-semibold tracking-tight text-[#0F172A]">
            {formatCurrency(totalEstimatedEarnings)}
          </p>
        </div>
        <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-700">
          Demo financial data
        </span>
      </div>

      <div className="mt-4 h-[250px] w-full min-w-0 sm:h-[280px]">
        <ResponsiveContainer height="100%" minWidth={0} width="100%">
          <AreaChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="owner-earnings-gradient" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#2563EB" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#2563EB" stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 5" vertical={false} />
            <XAxis
              axisLine={false}
              dataKey="label"
              interval={period === '30d' ? 4 : 0}
              tick={{ fill: '#94A3B8', fontSize: 11 }}
              tickLine={false}
              tickMargin={10}
            />
            <YAxis
              axisLine={false}
              tick={{ fill: '#94A3B8', fontSize: 11 }}
              tickFormatter={(value: number) => formatCompactCurrency(value)}
              tickLine={false}
              tickMargin={8}
              width={62}
            />
            <Tooltip
              contentStyle={{
                border: '1px solid #E2E8F0',
                borderRadius: '10px',
                boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
                fontSize: '12px',
              }}
              formatter={(value) => formatCurrency(Number(value))}
              labelStyle={{ color: '#0F172A', fontWeight: 600, marginBottom: 4 }}
              itemStyle={{ color: '#2563EB', padding: 0 }}
              cursor={{ stroke: '#94A3B8', strokeDasharray: '4 4' }}
            />
            <Area
              activeDot={{ fill: '#FFFFFF', r: 4, stroke: '#2563EB', strokeWidth: 2 }}
              dataKey="ownerEarnings"
              fill="url(#owner-earnings-gradient)"
              name="Owner earnings"
              stroke="#2563EB"
              strokeWidth={2.5}
              type="monotone"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}

export default RevenueChart