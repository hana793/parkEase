import { CalendarDays, Clock3 } from 'lucide-react'
import { formatTimeIn12Hour } from '../../utils/customerBookingDateTime'

interface DateTimePickerProps {
  date: string
  dateError?: string
  dateId: string
  dateLabel: string
  minDate: string
  onDateChange: (value: string) => void
  onTimeChange: (value: string) => void
  time: string
  timeError?: string
  timeId: string
  timeLabel: string
}

const inputClassName = [
  'mt-1.5 min-h-12 w-full min-w-0 rounded-xl border bg-white px-3 text-sm text-[#0F172A]',
  'outline-none transition focus-visible:border-blue-500 focus-visible:ring-2 focus-visible:ring-blue-100',
]

function DateTimePicker({
  date,
  dateError,
  dateId,
  dateLabel,
  minDate,
  onDateChange,
  onTimeChange,
  time,
  timeError,
  timeId,
  timeLabel,
}: DateTimePickerProps) {
  const dateErrorId = `${dateId}-error`
  const timeErrorId = `${timeId}-error`

  return (
    <fieldset className="min-w-0 rounded-2xl border border-[#E2E8F0] p-4 sm:p-5">
      <legend className="px-1 text-sm font-semibold text-[#0F172A]">{dateLabel.replace(' date', '')}</legend>
      <div className="grid min-w-0 gap-4 sm:grid-cols-2">
        <div className="min-w-0">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700" htmlFor={dateId}>
            <CalendarDays aria-hidden="true" className="shrink-0 text-blue-700" size={16} />
            {dateLabel}
          </label>
          <input
            aria-describedby={dateError ? dateErrorId : undefined}
            aria-invalid={Boolean(dateError)}
            className={`${inputClassName.join(' ')} ${dateError ? 'border-rose-400' : 'border-[#E2E8F0]'}`}
            id={dateId}
            min={minDate}
            onChange={(event) => onDateChange(event.target.value)}
            type="date"
            value={date}
          />
          {dateError && (
            <p className="mt-1.5 text-xs leading-5 text-rose-700" id={dateErrorId} role="alert">
              {dateError}
            </p>
          )}
        </div>

        <div className="min-w-0">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700" htmlFor={timeId}>
            <Clock3 aria-hidden="true" className="shrink-0 text-blue-700" size={16} />
            {timeLabel} (IST)
          </label>
          <input
            aria-describedby={timeError ? timeErrorId : undefined}
            aria-invalid={Boolean(timeError)}
            className={`${inputClassName.join(' ')} ${timeError ? 'border-rose-400' : 'border-[#E2E8F0]'}`}
            id={timeId}
            onChange={(event) => onTimeChange(event.target.value)}
            type="time"
            value={time}
          />
          <p className="mt-1.5 text-xs leading-5 text-slate-500">
            {time ? `Selected: ${formatTimeIn12Hour(time)} IST` : 'Choose a time in IST.'}
          </p>
          {timeError && (
            <p className="mt-1.5 text-xs leading-5 text-rose-700" id={timeErrorId} role="alert">
              {timeError}
            </p>
          )}
        </div>
      </div>
    </fieldset>
  )
}

export default DateTimePicker
