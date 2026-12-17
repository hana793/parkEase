import { formatDate, getIndiaDateKey, INDIA_TIME_ZONE } from './formatDate'

const INDIA_UTC_OFFSET_MINUTES = 5 * 60 + 30

export interface BookingDateTimeValues {
  arrivalDate: string
  arrivalTime: string
  departureDate: string
  departureTime: string
}

export interface BookingDateTimeErrors {
  arrivalDate?: string
  arrivalTime?: string
  departureDate?: string
  departureTime?: string
}

function getIndiaDateTimeTimestamp(date: string, time: string): number | undefined {
  const dateParts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date)
  const timeParts = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time)

  if (!dateParts || !timeParts) {
    return undefined
  }

  const [, yearValue, monthValue, dayValue] = dateParts
  const [, hourValue, minuteValue] = timeParts
  const year = Number(yearValue)
  const month = Number(monthValue)
  const day = Number(dayValue)
  const hour = Number(hourValue)
  const minute = Number(minuteValue)
  const wallClock = new Date(0)

  wallClock.setUTCFullYear(year, month - 1, day)
  wallClock.setUTCHours(hour, minute, 0, 0)

  if (
    wallClock.getUTCFullYear() !== year
    || wallClock.getUTCMonth() !== month - 1
    || wallClock.getUTCDate() !== day
  ) {
    return undefined
  }

  return wallClock.getTime() - INDIA_UTC_OFFSET_MINUTES * 60_000
}

export function formatTimeIn12Hour(time: string): string {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time)

  if (!match) {
    return ''
  }

  const hour = Number(match[1])
  const displayHour = hour % 12 || 12
  const period = hour < 12 ? 'AM' : 'PM'

  return `${displayHour}:${match[2]} ${period}`
}

export function formatBookingDateTime(date: string, time: string): string {
  const formattedDate = formatBookingDate(date)

  if (formattedDate === 'Not selected') {
    return time
      ? `${formattedDate} · ${formatTimeIn12Hour(time)} IST`
      : 'Not selected'
  }

  return time
    ? `${formattedDate} · ${formatTimeIn12Hour(time)} IST`
    : `${formattedDate} · Time not selected`
}

export function formatBookingDate(date: string): string {
  const timestamp = date ? getIndiaDateTimeTimestamp(date, '12:00') : undefined

  if (timestamp === undefined) {
    return 'Not selected'
  }

  return formatDate(new Date(timestamp), {
    day: '2-digit',
    month: 'short',
    weekday: 'short',
    year: 'numeric',
  })
}

export function getTodayInIndia(now = new Date()): string {
  return getIndiaDateKey(now)
}

export function getCurrentTimeInIndia(now = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    hourCycle: 'h23',
    minute: '2-digit',
    timeZone: INDIA_TIME_ZONE,
  }).formatToParts(now)
  const hour = parts.find((part) => part.type === 'hour')?.value
  const minute = parts.find((part) => part.type === 'minute')?.value

  if (!hour || !minute) {
    throw new RangeError('Unable to format time in Asia/Kolkata.')
  }

  return `${hour}:${minute}`
}

export function validateBookingDateTime(
  values: BookingDateTimeValues,
  now = new Date(),
): BookingDateTimeErrors {
  const errors: BookingDateTimeErrors = {}
  const today = getTodayInIndia(now)

  if (!values.arrivalDate) {
    errors.arrivalDate = 'Select an arrival date.'
  } else if (getIndiaDateTimeTimestamp(values.arrivalDate, '12:00') === undefined) {
    errors.arrivalDate = 'Enter a valid arrival date.'
  } else if (values.arrivalDate < today) {
    errors.arrivalDate = 'Arrival date cannot be in the past (IST).'
  }

  if (!values.arrivalTime) {
    errors.arrivalTime = 'Select an arrival time.'
  } else if (!formatTimeIn12Hour(values.arrivalTime)) {
    errors.arrivalTime = 'Enter a valid arrival time.'
  }

  if (!values.departureDate) {
    errors.departureDate = 'Select a departure date.'
  } else if (getIndiaDateTimeTimestamp(values.departureDate, '12:00') === undefined) {
    errors.departureDate = 'Enter a valid departure date.'
  }

  if (!values.departureTime) {
    errors.departureTime = 'Select a departure time.'
  } else if (!formatTimeIn12Hour(values.departureTime)) {
    errors.departureTime = 'Enter a valid departure time.'
  }

  const arrivalTimestamp = values.arrivalDate && values.arrivalTime
    ? getIndiaDateTimeTimestamp(values.arrivalDate, values.arrivalTime)
    : undefined
  const departureTimestamp = values.departureDate && values.departureTime
    ? getIndiaDateTimeTimestamp(values.departureDate, values.departureTime)
    : undefined

  if (arrivalTimestamp !== undefined && arrivalTimestamp <= now.getTime()) {
    errors.arrivalTime = 'Arrival date and time must be in the future (IST).'
  }

  if (
    arrivalTimestamp !== undefined
    && departureTimestamp !== undefined
    && departureTimestamp <= arrivalTimestamp
  ) {
    errors.departureTime = 'Departure must be later than arrival.'
  }

  return errors
}
