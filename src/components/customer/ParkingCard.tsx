import { useState } from 'react'
import { ArrowRight, MapPin, ParkingCircle, Star } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { formatCurrency } from '../../utils/formatCurrency'
import type { ParkingListing } from '../../types/customer.types'

interface ParkingCardProps {
  parking: ParkingListing
  sampleLabel?: string
  amenities?: string[]
}

function ParkingCard({ parking, sampleLabel, amenities }: ParkingCardProps) {
  const [imageLoadFailed, setImageLoadFailed] = useState(false)
  const [searchParams] = useSearchParams()
  const searchQuery = searchParams.toString()
  const detailsPath = `/customer/parking/${encodeURIComponent(parking.id)}${searchQuery ? `?${searchQuery}` : ''}`

  return (
    <article className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative h-44 bg-slate-100">
        {parking.imageUrl && !imageLoadFailed ? (
          <img
            alt={parking.imageAlt ?? `${parking.name} parking area`}
            className="h-full w-full object-cover"
            loading="lazy"
            onError={() => setImageLoadFailed(true)}
            src={parking.imageUrl}
          />
        ) : (
          <div
            aria-hidden="true"
            className="flex h-full items-center justify-center text-slate-400"
          >
            <ParkingCircle size={38} strokeWidth={1.5} />
          </div>
        )}
        {sampleLabel && (
          <span className="absolute left-3 top-3 rounded-full bg-slate-950/75 px-2.5 py-1 text-[11px] font-semibold text-white">
            {sampleLabel}
          </span>
        )}
      </div>
      <div className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <h2 className="min-w-0 text-base font-semibold text-[#0F172A]">{parking.name}</h2>
          {parking.rating !== undefined && (
            <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-slate-700">
              <Star aria-hidden="true" className="fill-amber-400 text-amber-400" size={15} />
              {parking.rating.toFixed(1)}
            </span>
          )}
        </div>
        <p className="mt-2 flex items-start gap-1.5 text-sm leading-5 text-slate-500">
          <MapPin aria-hidden="true" className="mt-0.5 shrink-0" size={15} />
          <span>{parking.address}</span>
        </p>
        {parking.parkingType && (
          <span className="mt-3 inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
            {parking.parkingType}
          </span>
        )}
        {amenities && amenities.length > 0 && (
          <div className="mt-4">
            <p className="text-xs font-medium text-slate-500">Sample amenities</p>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {amenities.map((amenity) => (
                <li
                  className="rounded-full bg-blue-50 px-2.5 py-1 text-xs text-blue-800"
                  key={amenity}
                >
                  {amenity}
                </li>
              ))}
            </ul>
          </div>
        )}
        <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3">
          <div>
            <dt className="text-xs text-slate-500">Hourly</dt>
            <dd className="mt-0.5 text-sm font-semibold text-[#0F172A]">
              {formatCurrency(parking.hourlyRate)}
              <span className="font-normal text-slate-500"> / hr</span>
            </dd>
          </div>
          {parking.dailyRate !== undefined && (
            <div>
              <dt className="text-xs text-slate-500">Daily</dt>
              <dd className="mt-0.5 text-sm font-semibold text-[#0F172A]">
                {formatCurrency(parking.dailyRate)}
                <span className="font-normal text-slate-500"> / day</span>
              </dd>
            </div>
          )}
        </dl>
        <Link
          className="mt-4 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          to={detailsPath}
        >
          View details
          <ArrowRight aria-hidden="true" size={16} />
        </Link>
      </div>
    </article>
  )
}

export default ParkingCard
