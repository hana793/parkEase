export const INDIA_TIME_ZONE = 'Asia/Kolkata'

export function formatDate(
  date: Date | string,
  options: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' },
): string {
  const dateValue = date instanceof Date ? date : new Date(date)

  return new Intl.DateTimeFormat('en-IN', {
    ...options,
    timeZone: INDIA_TIME_ZONE,
  }).format(dateValue)
}

export function getIndiaDateKey(date: Date | string): string {
  const dateValue = date instanceof Date ? date : new Date(date)
  const parts = new Intl.DateTimeFormat('en-CA', {
    day: '2-digit',
    month: '2-digit',
    timeZone: INDIA_TIME_ZONE,
    year: 'numeric',
  }).formatToParts(dateValue)
  const year = parts.find((part) => part.type === 'year')?.value
  const month = parts.find((part) => part.type === 'month')?.value
  const day = parts.find((part) => part.type === 'day')?.value

  if (!year || !month || !day) {
    throw new RangeError('Unable to format date in Asia/Kolkata.')
  }

  return `${year}-${month}-${day}`
}

export function getIndiaDateKeyDaysAgo(daysAgo: number, referenceDate = new Date()): string {
  if (!Number.isInteger(daysAgo) || daysAgo < 0) {
    throw new RangeError('daysAgo must be a non-negative integer.')
  }

  const [year, month, day] = getIndiaDateKey(referenceDate).split('-').map(Number)
  const shiftedDate = new Date(Date.UTC(year, month - 1, day - daysAgo))

  return [
    shiftedDate.getUTCFullYear(),
    String(shiftedDate.getUTCMonth() + 1).padStart(2, '0'),
    String(shiftedDate.getUTCDate()).padStart(2, '0'),
  ].join('-')
}