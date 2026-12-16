export interface Owner {
  id: string
  name: string
  role: string
}

export interface FinancialRecord {
  id: string
  bookingId: string
  propertyId: string
  occurredAt: string
  grossBookingValue: number
  refundAmount: number
}

export interface EarningsHistoryRecord {
  id: string
  recordedAt: string
  grossBookingValue: number
  refundAmount: number
}