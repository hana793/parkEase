import { customerHomeParkingSamples } from './customerHomeMockData'
import type { CustomerBookingHistoryEntry, CustomerBookingStatus } from '../types/customerBooking.types'
import { getTodayInIndia } from '../utils/customerBookingDateTime'

function getIndiaDateOffset(daysFromToday: number): string {
  const [year, month, day] = getTodayInIndia().split('-').map(Number)
  const offsetDate = new Date(Date.UTC(year, month - 1, day + daysFromToday))

  return [
    offsetDate.getUTCFullYear(),
    String(offsetDate.getUTCMonth() + 1).padStart(2, '0'),
    String(offsetDate.getUTCDate()).padStart(2, '0'),
  ].join('-')
}

function createDemoBooking(
  id: string,
  parkingId: string,
  daysFromToday: number,
  arrivalTime: string,
  departureTime: string,
  status: CustomerBookingStatus,
): CustomerBookingHistoryEntry {
  const parking = customerHomeParkingSamples.find((sample) => sample.id === parkingId)

  if (!parking) {
    throw new Error(`Unknown sample property ID in demo booking ${id}: ${parkingId}`)
  }

  const date = getIndiaDateOffset(daysFromToday)

  return {
    id,
    parkingAddress: parking.address,
    parkingId,
    parkingName: parking.name,
    startsAt: `${date}T${arrivalTime}:00+05:30`,
    endsAt: `${date}T${departureTime}:00+05:30`,
    status,
  }
}

export const customerBookingHistoryDemoData: CustomerBookingHistoryEntry[] = [
  createDemoBooking(
    'DEMO-BOOKING-001',
    'customer-sample-madhapur',
    2,
    '09:00',
    '10:30',
    'confirmed',
  ),
  createDemoBooking(
    'DEMO-BOOKING-002',
    'customer-sample-hitec-city',
    4,
    '18:00',
    '20:00',
    'pending',
  ),
  createDemoBooking(
    'DEMO-BOOKING-003',
    'customer-sample-gachibowli',
    -6,
    '11:00',
    '12:30',
    'completed',
  ),
  createDemoBooking(
    'DEMO-BOOKING-004',
    'customer-sample-kondapur',
    -3,
    '16:00',
    '17:00',
    'cancelled',
  ),
]
