import type { CustomerPayment } from '../types/customerPayment.types'

export interface PaymentService {
  getPaymentForBooking(bookingId: string): Promise<CustomerPayment | null>
  startPaymentForBooking(bookingId: string): Promise<CustomerPayment>
}
