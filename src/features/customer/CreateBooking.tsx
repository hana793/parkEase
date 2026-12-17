import { useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, CalendarClock, ParkingCircle } from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import BookingSummary from '../../components/customer/BookingSummary'
import DateTimePicker from '../../components/customer/DateTimePicker'
import BookingReview from './BookingReview'
import { customerHomeParkingSamples } from '../../data/customerHomeMockData'
import {
  formatBookingDate,
  formatTimeIn12Hour,
  getTodayInIndia,
  validateBookingDateTime,
  type BookingDateTimeErrors,
  type BookingDateTimeValues,
} from '../../utils/customerBookingDateTime'

function CreateBooking() {
  const { propertyId } = useParams<{ propertyId: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const parking = customerHomeParkingSamples.find((sample) => sample.id === propertyId)
  const [values, setValues] = useState<BookingDateTimeValues>(() => ({
    arrivalDate: searchParams.get('arrivalDate') ?? '',
    arrivalTime: searchParams.get('arrivalTime') ?? '',
    departureDate: searchParams.get('departureDate') ?? '',
    departureTime: searchParams.get('departureTime') ?? '',
  }))
  const [errors, setErrors] = useState<BookingDateTimeErrors>({})
  const [step, setStep] = useState<'selection' | 'review'>('selection')
  const today = getTodayInIndia()
  const earliestDepartureDate = values.arrivalDate && values.arrivalDate > today
    ? values.arrivalDate
    : today

  if (!parking) {
    return (
      <section className="mx-auto max-w-xl rounded-3xl border border-[#E2E8F0] bg-white px-6 py-12 text-center shadow-sm sm:px-10">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
          <ParkingCircle aria-hidden="true" size={28} />
        </span>
        <h1 className="mt-5 text-2xl font-bold tracking-tight text-[#0F172A]">
          Parking location not found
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

  function updateValue(field: keyof BookingDateTimeValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors({})
    setSearchParams((currentParams) => {
      const nextParams = new URLSearchParams(currentParams)
      if (value) {
        nextParams.set(field, value)
      } else {
        nextParams.delete(field)
      }
      return nextParams
    }, { replace: true })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validateBookingDateTime(values)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    setStep('review')
  }

  if (step === 'review' && parking) {
    return (
      <BookingReview
        onEdit={() => setStep('selection')}
        parking={parking}
        values={values}
      />
    )
  }

  const searchQuery = searchParams.toString()
  const propertyDetailsPath = parking
    ? `/customer/parking/${encodeURIComponent(parking.id)}${searchQuery ? `?${searchQuery}` : ''}`
    : '/customer/find-parking'

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-6 sm:space-y-8">
      <Link
        className="inline-flex min-h-10 items-center gap-2 rounded-lg text-sm font-semibold text-blue-700 transition hover:text-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        to={propertyDetailsPath}
      >
        <ArrowLeft aria-hidden="true" size={17} />
        Back to property details
      </Link>

      <header className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-7">
        <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
          <CalendarClock aria-hidden="true" size={15} />
          Date and time selection
        </span>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
          Choose your parking times
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#64748B]">
          Select when you plan to arrive and depart. All dates and times are shown in
          Asia/Kolkata (IST).
        </p>
        <p className="mt-3 inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
          Development sample · not live inventory
        </p>
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(18rem,0.8fr)] lg:gap-6">
        <form
          className="min-w-0 space-y-5 rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-7"
          noValidate
          onSubmit={handleSubmit}
        >
          <div>
            <h2 className="text-lg font-semibold text-[#0F172A]">Parking schedule</h2>
            <p className="mt-1 text-sm leading-5 text-[#64748B]">
              Your arrival must be in the future, and departure must be later than arrival.
            </p>
          </div>

          <DateTimePicker
            date={values.arrivalDate}
            dateError={errors.arrivalDate}
            dateId="booking-arrival-date"
            dateLabel="Arrival date"
            minDate={today}
            onDateChange={(value) => updateValue('arrivalDate', value)}
            onTimeChange={(value) => updateValue('arrivalTime', value)}
            time={values.arrivalTime}
            timeError={errors.arrivalTime}
            timeId="booking-arrival-time"
            timeLabel="Arrival time"
          />

          <DateTimePicker
            date={values.departureDate}
            dateError={errors.departureDate}
            dateId="booking-departure-date"
            dateLabel="Departure date"
            minDate={earliestDepartureDate}
            onDateChange={(value) => updateValue('departureDate', value)}
            onTimeChange={(value) => updateValue('departureTime', value)}
            time={values.departureTime}
            timeError={errors.departureTime}
            timeId="booking-departure-time"
            timeLabel="Departure time"
          />

          <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
            <button
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-6 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              type="submit"
            >
              Continue
              <ArrowRight aria-hidden="true" size={17} />
            </button>
            <p className="text-xs leading-5 text-slate-500">
              This step only checks your selection; it does not reserve a space.
            </p>
          </div>

        </form>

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
      </div>
    </div>
  )
}

export default CreateBooking
