import type {
  CreateCustomerBookingRequest,
  CustomerBooking,
} from '../types/customerBooking.types'

export interface BookingService {
  listBookings(): Promise<CustomerBooking[]>
  getBooking(bookingId: string): Promise<CustomerBooking | null>
  createBooking(request: CreateCustomerBookingRequest): Promise<CustomerBooking>
}
