import { useState } from 'react'
import { ArrowLeft, CalendarClock, CheckCircle2, MapPin, PencilLine } from 'lucide-react'
import BookingSummary from '../../components/customer/BookingSummary'
import ParkingGallery from '../../components/customer/ParkingGallery'
import type { CustomerHomeParkingSample } from '../../data/customerHomeMockData'
import type { BookingDateTimeValues } from '../../utils/customerBookingDateTime'
import {
  formatBookingDate,
  formatTimeIn12Hour,
  validateBookingDateTime,
} from '../../utils/customerBookingDateTime'
import type { BookingDateTimeErrors } from '../../utils/customerBookingDateTime'
import type { ParkingImage } from '../../types/customer.types'

interface BookingReviewProps {
  onEdit: () => void
  parking: CustomerHomeParkingSample
  values: BookingDateTimeValues
}

function BookingReview({ onEdit, parking, values }: BookingReviewProps) {
  const [confirmation, setConfirmation] = useState('')
  const [validationMessage, setValidationMessage] = useState('')
  const images: ParkingImage[] = parking.imageUrl
    ? [{
      src: parking.imageUrl,
      alt: parking.imageAlt ?? `${parking.name} parking area`,
    }]
    : []
  const details: BookingDateTimeErrors = validateBookingDateTime(values)
  const hasValidDetails = Object.keys(details).length === 0

  function handleConfirm() {
    if (!parking.id || !hasValidDetails) {
      setConfirmation('')
      setValidationMessage(
        !parking.id
          ? 'A parking property is required. Return to parking search and select a property.'
          : 'Booking dates and times are incomplete or invalid. Edit the details to continue.',
      )
      return
    }

    setValidationMessage('')
    setConfirmation(
      'Your booking details are valid. Booking creation, reservation and payment are not available yet.',
    )
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-6 sm:space-y-8">
      <button
        className="inline-flex min-h-10 items-center gap-2 rounded-lg text-sm font-semibold text-blue-700 transition hover:text-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        onClick={onEdit}
        type="button"
      >
        <ArrowLeft aria-hidden="true" size={17} />
        Back to date and time
      </button>

      <header className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-7">
        <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
          <CalendarClock aria-hidden="true" size={15} />
          Review your selection
        </span>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
          Review booking details
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#64748B]">
          Check the sample parking location and selected schedule before continuing.
        </p>
        <p className="mt-3 inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
          Development sample · not live inventory
        </p>
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(18rem,0.8fr)] lg:gap-6">
        <div className="min-w-0 space-y-5">
          <section
            aria-labelledby="review-property-title"
            className="overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-sm"
          >
            <div className="p-5 sm:p-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <h2 className="text-xl font-bold tracking-tight text-[#0F172A]" id="review-property-title">
                    {parking.name}
                  </h2>
                  <p className="mt-2 flex items-start gap-2 text-sm leading-6 text-[#64748B]">
                    <MapPin aria-hidden="true" className="mt-1 shrink-0 text-blue-700" size={17} />
                    <span>{parking.address}</span>
                  </p>
                </div>
                <span className="inline-flex w-fit shrink-0 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium capitalize text-slate-700">
                  {parking.parkingType}
                </span>
              </div>
            </div>
            <div className="border-t border-slate-100 p-4 sm:p-5">
              <ParkingGallery images={images} />
              <p className="mt-3 text-xs leading-5 text-slate-500">
                Illustrative development sample imagery; it may not depict an actual property.
              </p>
            </div>
          </section>

          <section
            aria-labelledby="review-schedule-title"
            className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-lg font-semibold text-[#0F172A]" id="review-schedule-title">
                Selected schedule
              </h2>
              <button
                className="inline-flex min-h-10 items-center justify-center gap-2 self-start rounded-xl border border-[#E2E8F0] px-4 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:self-auto"
                onClick={onEdit}
                type="button"
              >
                <PencilLine aria-hidden="true" size={16} />
                Edit
              </button>
            </div>

            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-4">
                <dt className="text-xs font-medium text-slate-500">Arrival date</dt>
                <dd className="mt-1 font-semibold text-[#0F172A]">
                  {formatBookingDate(values.arrivalDate)}
                </dd>
                <dt className="mt-3 text-xs font-medium text-slate-500">Arrival time</dt>
                <dd className="mt-1 font-semibold text-[#0F172A]">
                  {formatTimeIn12Hour(values.arrivalTime) || 'Not selected'} IST
                </dd>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <dt className="text-xs font-medium text-slate-500">Departure date</dt>
                <dd className="mt-1 font-semibold text-[#0F172A]">
                  {formatBookingDate(values.departureDate)}
                </dd>
                <dt className="mt-3 text-xs font-medium text-slate-500">Departure time</dt>
                <dd className="mt-1 font-semibold text-[#0F172A]">
                  {formatTimeIn12Hour(values.departureTime) || 'Not selected'} IST
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-xs leading-5 text-slate-500">
              Dates and times are displayed in Asia/Kolkata (IST).
            </p>
          </section>
        </div>

        <div className="space-y-5 lg:sticky lg:top-6">
          <BookingSummary
            summary={{
              arrivalDate: formatBookingDate(values.arrivalDate),
              arrivalTime: formatTimeIn12Hour(values.arrivalTime) || 'Not selected',
              dailyRate: parking.dailyRate,
              departureDate: formatBookingDate(values.departureDate),
              departureTime: formatTimeIn12Hour(values.departureTime) || 'Not selected',
              hourlyRate: parking.hourlyRate,
              parkingName: parking.name,
            }}
          />
          <section className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-base font-semibold text-[#0F172A]">Ready to continue?</h2>
            <p className="mt-2 text-sm leading-5 text-[#64748B]">
              Continuing only confirms that these sample details are valid. It will not create a
              booking or hold a parking space.
            </p>
            <button
              className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              onClick={handleConfirm}
              type="button"
            >
              <CheckCircle2 aria-hidden="true" size={18} />
              Confirm &amp; Continue
            </button>
            {validationMessage && (
              <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm leading-5 text-rose-800" role="alert">
                {validationMessage}
              </p>
            )}
            {confirmation && (
              <p className="mt-3 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2.5 text-sm leading-5 text-blue-800" role="status">
                {confirmation}
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}

export default BookingReview
