import { useState } from 'react'
import { CalendarClock, ChevronDown, ImageOff, MapPin, ParkingCircle } from 'lucide-react'
import type { CustomerHomeParkingSample } from '../../data/customerHomeMockData'
import type { CustomerBookingHistoryEntry } from '../../types/customerBooking.types'
import { formatDate, INDIA_TIME_ZONE } from '../../utils/formatDate'
import { formatCurrency } from '../../utils/formatCurrency'
import BookingStatusBadge from './BookingStatusBadge'

interface BookingCardProps {
  booking: CustomerBookingHistoryEntry
  expanded: boolean
  onToggleDetails: () => void
  parking?: CustomerHomeParkingSample
}

const timeFormatter = new Intl.DateTimeFormat('en-IN', {
  hour: 'numeric',
  hour12: true,
  minute: '2-digit',
  timeZone: INDIA_TIME_ZONE,
})

function formatBookingDateTime(value: string): string {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Date and time unavailable'
  }

  const formattedDate = formatDate(date, {
    day: '2-digit',
    month: 'short',
    weekday: 'short',
    year: 'numeric',
  })

  return `${formattedDate} · ${timeFormatter.format(date)} IST`
}

function BookingCard({ booking, expanded, onToggleDetails, parking }: BookingCardProps) {
  const [imageLoadFailed, setImageLoadFailed] = useState(false)
  const detailsId = `booking-details-${booking.id.toLowerCase()}`
  const imageAlt = parking?.imageAlt ?? `${booking.parkingName} parking area`

  return (
    <article className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm">
      <div className="grid min-w-0 md:grid-cols-[minmax(12rem,0.8fr)_minmax(0,1.2fr)]">
        <div className="relative min-h-48 bg-slate-100 md:min-h-full">
          {parking?.imageUrl && !imageLoadFailed ? (
            <img
              alt={imageAlt}
              className="absolute inset-0 h-full w-full object-cover"
              loading="lazy"
              onError={() => setImageLoadFailed(true)}
              src={parking.imageUrl}
            />
          ) : (
            <div className="flex min-h-48 h-full flex-col items-center justify-center gap-2 text-sm text-slate-500">
              <ImageOff aria-hidden="true" size={25} />
              <span>Sample photo unavailable</span>
            </div>
          )}
          <span className="absolute left-3 top-3 rounded-full bg-slate-950/75 px-2.5 py-1 text-[11px] font-semibold text-white">
            Demo record
          </span>
        </div>

        <div className="min-w-0 p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <h2 className="break-words text-base font-semibold text-[#0F172A]">
                {booking.parkingName}
              </h2>
              <p className="mt-1 break-all text-xs text-slate-500">
                Demo reference: {booking.id}
              </p>
            </div>
            <BookingStatusBadge status={booking.status} />
          </div>

          <p className="mt-4 flex items-start gap-2 text-sm leading-5 text-slate-600">
            <MapPin aria-hidden="true" className="mt-0.5 shrink-0 text-slate-400" size={16} />
            <span>{booking.parkingAddress}</span>
          </p>

          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div className="min-w-0">
              <dt className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <CalendarClock aria-hidden="true" className="shrink-0" size={15} />
                Arrival
              </dt>
              <dd className="mt-1 break-words font-medium leading-5 text-slate-800">
                {formatBookingDateTime(booking.startsAt)}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <CalendarClock aria-hidden="true" className="shrink-0" size={15} />
                Departure
              </dt>
              <dd className="mt-1 break-words font-medium leading-5 text-slate-800">
                {formatBookingDateTime(booking.endsAt)}
              </dd>
            </div>
          </dl>

          <button
            aria-controls={detailsId}
            aria-expanded={expanded}
            className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-lg text-sm font-semibold text-blue-700 transition hover:text-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            onClick={onToggleDetails}
            type="button"
          >
            {expanded ? 'Hide details' : 'View details'}
            <ChevronDown
              aria-hidden="true"
              className={`transition-transform ${expanded ? 'rotate-180' : ''}`}
              size={17}
            />
          </button>
        </div>
      </div>

      {expanded && (
        <section
          aria-labelledby={`${detailsId}-title`}
          className="border-t border-slate-100 bg-slate-50 p-4 sm:p-5"
          id={detailsId}
        >
          <h3 className="text-sm font-semibold text-[#0F172A]" id={`${detailsId}-title`}>
            Demo booking details
          </h3>
          <div className="mt-4 grid gap-5 md:grid-cols-2">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Property
              </h4>
              <p className="mt-2 font-medium text-slate-800">{booking.parkingName}</p>
              <p className="mt-1 text-sm leading-5 text-slate-600">{booking.parkingAddress}</p>
              {parking?.parkingType && (
                <p className="mt-2 inline-flex items-center gap-2 text-sm text-slate-600">
                  <ParkingCircle aria-hidden="true" className="text-blue-700" size={16} />
                  {parking.parkingType}
                </p>
              )}
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Reference prices
              </h4>
              {parking ? (
                <dl className="mt-2 space-y-2 text-sm">
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-slate-600">Hourly</dt>
                    <dd className="font-semibold text-[#0F172A]">
                      {formatCurrency(parking.hourlyRate)} / hour
                    </dd>
                  </div>
                  {parking.dailyRate !== undefined && (
                    <div className="flex flex-wrap justify-between gap-2">
                      <dt className="text-slate-600">Daily</dt>
                      <dd className="font-semibold text-[#0F172A]">
                        {formatCurrency(parking.dailyRate)} / day
                      </dd>
                    </div>
                  )}
                </dl>
              ) : (
                <p className="mt-2 text-sm text-slate-600">Sample reference prices unavailable.</p>
              )}
              <p className="mt-2 text-xs leading-5 text-slate-500">
                Reference prices only. No booking amount is calculated.
              </p>
            </div>
          </div>
        </section>
      )}
    </article>
  )
}

export default BookingCard
