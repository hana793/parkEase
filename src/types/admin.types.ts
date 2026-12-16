import type { BookingStatus, ParkingBooking } from './booking.types'

export type AdminPaymentStatus = 'Paid' | 'Pending' | 'Failed' | 'Refunded'
export type AdminVehicleType = 'Car' | 'SUV' | 'Motorcycle'

export interface AdminBookingCancellation {
  cancelledAt: string
  cancelledBy: 'Admin demonstration'
  reason: string
}

export interface AdminBookingRecord extends ParkingBooking {
  bookingReference: string
  customerId: string
  vehicleType: AdminVehicleType
  bookingCreatedAt: string
  parkingEndAt: string
  paymentStatus: AdminPaymentStatus
  transactionReference?: string
  cancellation?: AdminBookingCancellation
}

export type AdminBookingStatus = BookingStatus
