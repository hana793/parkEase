export type CustomerBookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled'

export interface CustomerBooking {
  id: string
  parkingName: string
  parkingAddress: string
  startsAt: string
  endsAt: string
  vehicleRegistration: string
  totalAmount: number
  status: CustomerBookingStatus
}

export type CustomerBookingHistoryEntry = Pick<
  CustomerBooking,
  'id' | 'parkingName' | 'parkingAddress' | 'startsAt' | 'endsAt' | 'status'
> & {
  parkingId: string
}

export interface CreateCustomerBookingRequest {
  parkingId: string
  vehicleId: string
  startsAt: string
  endsAt: string
}
