import { ArrowUpRight, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { mockParkingProperties } from '../../data/mockData'
import { formatCurrency } from '../../utils/formatCurrency'

function PropertyOverview() {
  return (
    <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[#0F172A]">Property Overview</h2>
          <p className="mt-1 text-xs text-[#64748B]">A quick look at your parking locations</p>
        </div>
        <Link
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-sm font-medium text-blue-600 transition hover:bg-blue-50 hover:text-blue-700"
          to="/owner/properties"
        >
          View all properties
          <ArrowUpRight aria-hidden="true" size={16} />
        </Link>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {mockParkingProperties.map((property) => {
          const occupancy = property.totalSpaces === 0
            ? 0
            : (property.occupiedSpaces / property.totalSpaces) * 100

          return (
            <article
              className="min-w-0 rounded-xl border border-slate-200 p-4 transition duration-200 hover:border-blue-200 hover:shadow-sm"
              key={property.id}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold text-slate-900" title={property.name}>
                    {property.name}
                  </h3>
                  <p className="mt-1 flex items-center gap-1 truncate text-xs text-slate-500">
                    <MapPin aria-hidden="true" className="shrink-0" size={13} />
                    {property.location}
                  </p>
                </div>
                <span className="shrink-0 rounded-md bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-600">
                  {property.totalSpaces} total
                </span>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-600">Occupancy</span>
                  <span className="font-semibold text-slate-800">{occupancy.toFixed(0)}%</span>
                </div>
                <div
                  aria-label={`${occupancy.toFixed(0)} percent occupied`}
                  aria-valuemax={100}
                  aria-valuemin={0}
                  aria-valuenow={occupancy}
                  className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100"
                  role="progressbar"
                >
                  <div
                    className="h-full rounded-full bg-blue-600 transition-[width] duration-300"
                    style={{ width: `${occupancy}%` }}
                  />
                </div>
              </div>

              <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3">
                <div>
                  <dt className="text-[10px] text-slate-500">Available</dt>
                  <dd className="mt-1 text-sm font-semibold text-emerald-700">{property.availableSpaces}</dd>
                </div>
                <div>
                  <dt className="text-[10px] text-slate-500">Occupied</dt>
                  <dd className="mt-1 text-sm font-semibold text-blue-700">{property.occupiedSpaces}</dd>
                </div>
                <div>
                  <dt className="text-[10px] text-slate-500">Reserved</dt>
                  <dd className="mt-1 text-sm font-semibold text-violet-700">{property.reservedSpaces}</dd>
                </div>
              </dl>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <span className="text-xs font-semibold text-slate-800">
                  {formatCurrency(property.hourlyRate)}
                  <span className="font-normal text-slate-500"> / hour</span>
                </span>
                <Link
                  aria-label={`Manage ${property.name}`}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                  to={`/owner/properties/edit/${property.id}`}
                >
                  Manage
                </Link>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

export default PropertyOverview
