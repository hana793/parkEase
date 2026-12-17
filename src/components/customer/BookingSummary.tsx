import { formatCurrency } from '../../utils/formatCurrency'

export interface BookingSummaryValues {
  parkingName: string
  arrivalDate: string
  arrivalTime: string
  departureDate: string
  departureTime: string
  hourlyRate: number
  dailyRate: number
}

interface BookingSummaryProps {
  summary: BookingSummaryValues
}

function formatSummaryDateTime(date: string, time: string): string {
  const dateValue = date.trim()
  const timeValue = time.trim()

  if (
    !dateValue
    || !timeValue
    || dateValue === 'Not selected'
    || timeValue === 'Not selected'
  ) {
    return 'Not selected'
  }

  return `${dateValue} · ${timeValue} IST`
}

function BookingSummary({ summary }: BookingSummaryProps) {
  return (
    <aside
      aria-labelledby="booking-summary-title"
      className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6"
    >
      <h2 className="text-base font-semibold text-[#0F172A]" id="booking-summary-title">
        Booking summary
      </h2>
      <p className="mt-3 text-sm font-semibold text-slate-800">{summary.parkingName}</p>
      <dl className="mt-4 space-y-4 border-t border-slate-100 pt-4 text-sm">
        <div>
          <dt className="text-xs font-medium text-slate-500">Arrival</dt>
          <dd className="mt-1 leading-5 text-slate-800">
            {formatSummaryDateTime(summary.arrivalDate, summary.arrivalTime)}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-slate-500">Departure</dt>
          <dd className="mt-1 leading-5 text-slate-800">
            {formatSummaryDateTime(summary.departureDate, summary.departureTime)}
          </dd>
        </div>
      </dl>
      <div className="mt-5 rounded-2xl bg-slate-50 p-4">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-600">
          Sample reference rates
        </h3>
        <dl className="mt-3 space-y-2.5 text-sm">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-slate-600">Hourly</dt>
            <dd className="font-semibold text-[#0F172A]">
              {formatCurrency(summary.hourlyRate)} / hour
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-slate-600">Daily</dt>
            <dd className="font-semibold text-[#0F172A]">
              {formatCurrency(summary.dailyRate)} / day
            </dd>
          </div>
        </dl>
      </div>
      <p className="mt-3 text-xs leading-5 text-slate-500">
        Reference rates only. No booking amount or reservation is calculated.
      </p>
    </aside>
  )
}

export default BookingSummary
