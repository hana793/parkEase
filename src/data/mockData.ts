import type { ParkingBooking } from '../types/booking.types'
import type { EarningsHistoryRecord, FinancialRecord, Owner } from '../types/owner.types'
import type { ParkingProperty } from '../types/property.types'
import { getIndiaDateKeyDaysAgo } from '../utils/formatDate'

function indiaTimestamp(daysAgo: number, hour: number, minute = 0): string {
  const dateKey = getIndiaDateKeyDaysAgo(daysAgo)

  return `${dateKey}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00+05:30`
}

export const demoOwner: Owner = {
  id: 'owner-001',
  name: 'Chinnu',
  role: 'Parking Owner',
}

export const mockParkingProperties: ParkingProperty[] = [
  {
    id: 'property-001',
    name: 'Madhapur Central Parking',
    location: 'Madhapur, Hyderabad',
    totalSpaces: 40,
    availableSpaces: 15,
    occupiedSpaces: 20,
    reservedSpaces: 5,
    hourlyRate: 40,
  },
  {
    id: 'property-002',
    name: 'HITEC City Parking',
    location: 'HITEC City, Hyderabad',
    totalSpaces: 30,
    availableSpaces: 10,
    occupiedSpaces: 15,
    reservedSpaces: 5,
    hourlyRate: 50,
  },
  {
    id: 'property-003',
    name: 'Gachibowli Parking Hub',
    location: 'Gachibowli, Hyderabad',
    totalSpaces: 30,
    availableSpaces: 12,
    occupiedSpaces: 15,
    reservedSpaces: 3,
    hourlyRate: 35,
  },
  {
    id: 'property-004',
    name: 'Kondapur Parking',
    location: 'Kondapur, Hyderabad',
    totalSpaces: 20,
    availableSpaces: 8,
    occupiedSpaces: 10,
    reservedSpaces: 2,
    hourlyRate: 30,
  },
]

export const mockBookings: ParkingBooking[] = [
  {
    id: 'BK-8108',
    vehicleNumber: 'TS 09 XX 4821',
    propertyId: 'property-001',
    arrivalAt: indiaTimestamp(0, 10, 30),
    durationHours: 4,
    amount: 640,
    status: 'Confirmed',
  },
  {
    id: 'BK-8107',
    vehicleNumber: 'TS 08 XX 1594',
    propertyId: 'property-002',
    arrivalAt: indiaTimestamp(0, 8, 15),
    durationHours: 2,
    amount: 360,
    status: 'Checked In',
  },
  {
    id: 'BK-8106',
    vehicleNumber: 'TS 07 XX 6732',
    propertyId: 'property-003',
    arrivalAt: indiaTimestamp(1, 17, 45),
    durationHours: 3,
    amount: 315,
    status: 'Completed',
  },
  {
    id: 'BK-8105',
    vehicleNumber: 'TS 10 XX 2086',
    propertyId: 'property-004',
    arrivalAt: indiaTimestamp(2, 13, 15),
    durationHours: 5,
    amount: 500,
    status: 'Cancelled',
  },
  {
    id: 'BK-8104',
    vehicleNumber: 'TS 09 XX 7310',
    propertyId: 'property-001',
    arrivalAt: indiaTimestamp(2, 9, 0),
    durationHours: 3,
    amount: 450,
    status: 'Completed',
  },
  {
    id: 'BK-8103',
    vehicleNumber: 'TS 11 XX 9462',
    propertyId: 'property-002',
    arrivalAt: indiaTimestamp(3, 16, 30),
    durationHours: 2,
    amount: 280,
    status: 'Checked In',
  },
  {
    id: 'BK-8102',
    vehicleNumber: 'TS 09 XX 5148',
    propertyId: 'property-003',
    arrivalAt: indiaTimestamp(5, 11, 0),
    durationHours: 4,
    amount: 560,
    status: 'Completed',
  },
  {
    id: 'BK-8101',
    vehicleNumber: 'TS 08 XX 3675',
    propertyId: 'property-004',
    arrivalAt: indiaTimestamp(6, 9, 30),
    durationHours: 2,
    amount: 240,
    status: 'Confirmed',
  },
]

export const demoFinancialRecords: FinancialRecord[] = mockBookings.map((booking) => ({
  id: `FIN-${booking.id}`,
  bookingId: booking.id,
  propertyId: booking.propertyId,
  occurredAt: booking.arrivalAt,
  grossBookingValue: booking.amount,
  refundAmount: booking.status === 'Cancelled' ? booking.amount : 0,
}))

export const demoEarningsHistory: EarningsHistoryRecord[] = Array.from(
  { length: 400 },
  (_, index) => {
    const daysAgo = 399 - index
    const grossBookingValue = 1850 + ((index * 173) % 1950) + (index % 7) * 145
    const refundAmount = index % 17 === 0 ? 180 : 0

    return {
      id: `earnings-${getIndiaDateKeyDaysAgo(daysAgo)}`,
      recordedAt: indiaTimestamp(daysAgo, 23, 45),
      grossBookingValue,
      refundAmount,
    }
  },
)