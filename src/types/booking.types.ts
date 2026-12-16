export type BookingStatus = 'Confirmed' | 'Checked In' | 'Completed' | 'Cancelled'

export interface ParkingBooking {
  id: string
  vehicleNumber: string
  propertyId: string
  arrivalAt: string
  durationHours: number
  amount: number
  status: BookingStatus
}