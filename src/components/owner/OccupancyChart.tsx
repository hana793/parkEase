import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'

interface OccupancyChartProps {
  availableSpaces: number
  occupiedSpaces: number
  reservedSpaces: number
}

const statusColors = {
  Available: '#10B981',
  Occupied: '#2563EB',
  Reserved: '#8B5CF6',
}

function OccupancyChart({
  availableSpaces,
  occupiedSpaces,
  reservedSpaces,
}: OccupancyChartProps) {
  const data = [
    { name: 'Available', value: availableSpaces, color: statusColors.Available },
    { name: 'Occupied', value: occupiedSpaces, color: statusColors.Occupied },
    { name: 'Reserved', value: reservedSpaces, color: statusColors.Reserved },
  ]
  const totalCapacity = availableSpaces + occupiedSpaces + reservedSpaces
  const physicalOccupancy = totalCapacity === 0 ? 0 : (occupiedSpaces / totalCapacity) * 100

  return (
    <section
      aria-label={`Parking occupancy. ${occupiedSpaces} occupied out of ${totalCapacity} total spaces.`}
      className="min-w-0 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <h2 className="text-base font-semibold text-[#0F172A]">Parking Occupancy</h2>
        <p className="mt-1 text-xs text-[#64748B]">{totalCapacity} spaces across all properties</p>
      </div>

      <div className="relative mx-auto mt-3 h-48 max-w-[250px]">
        <ResponsiveContainer height="100%" width="100%">
          <PieChart>
            <Pie
              aria-label="Available, occupied and reserved parking spaces"
              data={data}
              dataKey="value"
              endAngle={-270}
              innerRadius="68%"
              nameKey="name"
              outerRadius="88%"
              paddingAngle={totalCapacity > 0 ? 3 : 0}
              startAngle={90}
              stroke="none"
            >
              {data.map((entry) => (
                <Cell fill={entry.color} key={entry.name} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) => `${Number(value)} spaces`}
              contentStyle={{
                border: '1px solid #E2E8F0',
                borderRadius: '10px',
                boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
                fontSize: '12px',
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold tracking-tight text-[#0F172A]">
            {physicalOccupancy.toFixed(0)}%
          </span>
          <span className="mt-0.5 text-[11px] text-[#64748B]">physically occupied</span>
        </div>
      </div>

      <div className="mt-1 space-y-3">
        <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] gap-3 border-b border-slate-100 pb-2 text-[10px] font-medium uppercase tracking-wide text-slate-400">
          <span>Status</span>
          <span className="text-right">Spaces</span>
          <span className="w-12 text-right">Share</span>
        </div>
        {data.map((entry) => {
          const percentage = totalCapacity === 0 ? 0 : (entry.value / totalCapacity) * 100

          return (
            <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3" key={entry.name}>
              <span className="flex min-w-0 items-center gap-2 text-xs font-medium text-slate-600">
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: entry.color }} />
                <span className="truncate">{entry.name}</span>
              </span>
              <span className="text-right text-xs font-semibold text-slate-800">{entry.value}</span>
              <span className="w-12 text-right text-xs text-slate-500">{percentage.toFixed(0)}%</span>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default OccupancyChart
