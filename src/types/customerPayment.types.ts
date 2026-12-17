export type CustomerPaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded'

export interface CustomerPayment {
  id: string
  bookingId: string
  amount: number
  status: CustomerPaymentStatus
  createdAt: string
}
