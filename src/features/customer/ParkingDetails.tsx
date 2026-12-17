import { ArrowLeft, MapPin, ParkingCircle, Pin, Wallet } from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import ParkingGallery from '../../components/customer/ParkingGallery'
import { customerHomeParkingSamples } from '../../data/customerHomeMockData'
import type { ParkingImage } from '../../types/customer.types'
import { formatCurrency } from '../../utils/formatCurrency'

function ParkingDetails() {
  const { id } = useParams<{ id: string }>()
  const [searchParams] = useSearchParams()
  const parking = customerHomeParkingSamples.find((sample) => sample.id === id)

  if (!parking) {
    return (
      <section className="mx-auto max-w-xl rounded-3xl border border-[#E2E8F0] bg-white px-6 py-12 text-center shadow-sm sm:px-10">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
          <ParkingCircle aria-hidden="true" size={28} />
        </span>
        <p className="mt-5 text-sm font-semibold text-blue-700">Parking location</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A]">
          Property not found
        </h1>
        <p className="mt-3 text-sm leading-6 text-[#64748B]">
          This property is not included in the available development sample data.
        </p>
        <Link
          className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          to="/customer/find-parking"
        >
          <ArrowLeft aria-hidden="true" size={17} />
          Back to parking search
        </Link>
      </section>
    )
  }

  const images: ParkingImage[] = parking.imageUrl
    ? [{
      src: parking.imageUrl,
      alt: parking.imageAlt ?? `${parking.name} parking area`,
    }]
    : []
  const searchQuery = searchParams.toString()
  const searchPath = `/customer/find-parking${searchQuery ? `?${searchQuery}` : ''}`
  const bookingPath = `/customer/booking/${encodeURIComponent(parking.id)}${searchQuery ? `?${searchQuery}` : ''}`

  return (
    <div className="space-y-6 pb-6 sm:space-y-8">
      <Link
        className="inline-flex min-h-10 items-center gap-2 rounded-lg text-sm font-semibold text-blue-700 transition hover:text-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        to={searchPath}
      >
        <ArrowLeft aria-hidden="true" size={17} />
        Back to parking search
      </Link>

      <header className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-7">
        <span className="inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
          Development sample · not live inventory
        </span>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
              {parking.name}
            </h1>
            <p className="mt-2 flex items-start gap-2 text-sm leading-6 text-[#64748B]">
              <MapPin aria-hidden="true" className="mt-1 shrink-0 text-blue-600" size={17} />
              <span>{parking.address}</span>
            </p>
          </div>
          <span className="inline-flex w-fit shrink-0 items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700">
            <ParkingCircle aria-hidden="true" className="text-blue-700" size={18} />
            {parking.parkingType}
          </span>
        </div>
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(18rem,0.85fr)] lg:gap-6">
        <section
          aria-labelledby="property-photos-heading"
          className="min-w-0 rounded-3xl border border-[#E2E8F0] bg-white p-4 shadow-sm sm:p-5 lg:col-start-1 lg:row-start-1"
        >
          <h2 className="mb-4 text-lg font-semibold text-[#0F172A]" id="property-photos-heading">
            Property photos
          </h2>
          <ParkingGallery images={images} />
          <p className="mt-3 text-xs leading-5 text-slate-500">
            Illustrative development sample imagery; it may not depict an actual property.
          </p>
        </section>

        <aside
          aria-labelledby="property-pricing-heading"
          className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6 lg:col-start-2 lg:row-span-2 lg:row-start-1"
        >
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
            <Wallet aria-hidden="true" size={21} />
          </span>
          <h2 className="mt-4 text-lg font-semibold text-[#0F172A]" id="property-pricing-heading">
            Sample pricing
          </h2>
          <p className="mt-1 text-sm leading-5 text-[#64748B]">
            Development sample rates only. No booking total or extra charges are calculated.
          </p>
          <dl className="mt-5 divide-y divide-slate-100 border-y border-slate-100">
            <div className="flex items-center justify-between gap-4 py-4">
              <dt className="text-sm text-slate-600">Hourly rate</dt>
              <dd className="text-lg font-bold text-[#0F172A]">
                {formatCurrency(parking.hourlyRate)}
                <span className="ml-1 text-xs font-normal text-slate-500">/ hour</span>
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-4">
              <dt className="text-sm text-slate-600">Daily rate</dt>
              <dd className="text-lg font-bold text-[#0F172A]">
                {formatCurrency(parking.dailyRate)}
                <span className="ml-1 text-xs font-normal text-slate-500">/ day</span>
              </dd>
            </div>
          </dl>
          <Link
            className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[#2563EB] px-5 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            to={bookingPath}
          >
            Book Parking
          </Link>
        </aside>

        <section
          aria-labelledby="property-location-heading"
          className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6 lg:col-start-1 lg:row-start-2"
        >
          <h2 className="text-lg font-semibold text-[#0F172A]" id="property-location-heading">
            Location
          </h2>
          <div className="mt-4 flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <Pin aria-hidden="true" size={19} />
            </span>
            <dl className="grid min-w-0 flex-1 gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium text-slate-500">Full address</dt>
                <dd className="mt-1 text-sm leading-5 text-slate-800">{parking.address}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Area</dt>
                <dd className="mt-1 text-sm text-slate-800">{parking.area}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">City</dt>
                <dd className="mt-1 text-sm text-slate-800">{parking.city}</dd>
              </div>
            </dl>
          </div>
          <p className="mt-4 text-xs leading-5 text-slate-500">
            Location details come from sample data. A live map and GPS integration are not connected.
          </p>
        </section>

        {parking.amenities.length > 0 && (
          <section
            aria-labelledby="property-amenities-heading"
            className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6 lg:col-span-2 lg:row-start-3"
          >
            <h2 className="text-lg font-semibold text-[#0F172A]" id="property-amenities-heading">
              Sample amenities
            </h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {parking.amenities.map((amenity) => (
                <li
                  className="rounded-full bg-blue-50 px-3 py-2 text-sm font-medium text-blue-800"
                  key={amenity}
                >
                  {amenity}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  )
}

export default ParkingDetails
