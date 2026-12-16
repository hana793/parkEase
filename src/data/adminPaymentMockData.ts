import { adminBookingRecords } from './adminMockData'
import type { AdminPaymentStatus } from '../types/admin.types'

export type AdminPaymentMethod = 'UPI' | 'Credit Card' | 'Debit Card' | 'Net Banking' | 'Wallet'

export interface AdminPaymentRecord {
  transactionId: string
  bookingId: string
  amount: number
  paymentMethod: AdminPaymentMethod
  paymentDate: string
  paymentStatus: AdminPaymentStatus
  refundAmount: number
  refundReference?: string
}

interface AdminPaymentDemoDetails {
  transactionId: string
  paymentMethod: AdminPaymentMethod
  paymentDate: string
  refundAmount: number
  refundReference?: string
}

const paymentDetailsByBookingId: Record<string, AdminPaymentDemoDetails> = {
  'ADMIN-BKG-5101': {
    transactionId: 'DEMO-TXN-81001',
    paymentMethod: 'UPI',
    paymentDate: '2026-12-15T09:20:00+05:30',
    refundAmount: 0,
  },
  'ADMIN-BKG-5102': {
    transactionId: 'DEMO-TXN-81002',
    paymentMethod: 'Credit Card',
    paymentDate: '2026-12-16T07:43:00+05:30',
    refundAmount: 0,
  },
  'ADMIN-BKG-5103': {
    transactionId: 'DEMO-TXN-81003',
    paymentMethod: 'UPI',
    paymentDate: '2026-12-15T18:26:00+05:30',
    refundAmount: 0,
  },
  'ADMIN-BKG-5104': {
    transactionId: 'DEMO-TXN-81004',
    paymentMethod: 'Debit Card',
    paymentDate: '2026-12-15T12:06:00+05:30',
    refundAmount: 0,
  },
  'ADMIN-BKG-5105': {
    transactionId: 'DEMO-TXN-81005',
    paymentMethod: 'Net Banking',
    paymentDate: '2026-12-14T16:35:00+05:30',
    refundAmount: 0,
  },
  'ADMIN-BKG-5106': {
    transactionId: 'DEMO-TXN-81006',
    paymentMethod: 'Wallet',
    paymentDate: '2026-12-14T11:16:00+05:30',
    refundAmount: 50,
    refundReference: 'DEMO-RFND-91006',
  },
  'ADMIN-BKG-5107': {
    transactionId: 'DEMO-TXN-81007',
    paymentMethod: 'UPI',
    paymentDate: '2026-12-13T10:12:00+05:30',
    refundAmount: 0,
  },
  'ADMIN-BKG-5108': {
    transactionId: 'DEMO-TXN-81008',
    paymentMethod: 'Credit Card',
    paymentDate: '2026-12-12T14:51:00+05:30',
    refundAmount: 0,
  },
  'ADMIN-BKG-5109': {
    transactionId: 'DEMO-TXN-81009',
    paymentMethod: 'UPI',
    paymentDate: '2026-12-11T08:23:00+05:30',
    refundAmount: 0,
  },
  'ADMIN-BKG-5110': {
    transactionId: 'DEMO-TXN-81010',
    paymentMethod: 'Debit Card',
    paymentDate: '2026-12-10T17:04:00+05:30',
    refundAmount: 50,
    refundReference: 'DEMO-RFND-91110',
  },
  'ADMIN-BKG-5111': {
    transactionId: 'DEMO-TXN-81011',
    paymentMethod: 'Wallet',
    paymentDate: '2026-12-09T13:29:00+05:30',
    refundAmount: 0,
  },
  'ADMIN-BKG-5112': {
    transactionId: 'DEMO-TXN-81012',
    paymentMethod: 'Net Banking',
    paymentDate: '2026-12-08T09:44:00+05:30',
    refundAmount: 0,
  },
}

export const adminPaymentRecords: AdminPaymentRecord[] = adminBookingRecords.map((booking) => {
  const paymentDetails = paymentDetailsByBookingId[booking.id]
  if (!paymentDetails) {
    throw new Error(`Missing Admin payment demonstration data for booking ${booking.id}.`)
  }
  if (paymentDetails.refundAmount > booking.amount) {
    throw new RangeError(`Refund amount exceeds booking amount for ${booking.id}.`)
  }
  if ((booking.paymentStatus === 'Refunded') !== (paymentDetails.refundAmount > 0)) {
    throw new Error(`Refund demonstration data does not match payment status for ${booking.id}.`)
  }
  if (
    booking.transactionReference
    && booking.transactionReference !== paymentDetails.transactionId
  ) {
    throw new Error(`Transaction reference does not match booking ${booking.id}.`)
  }

  return {
    ...paymentDetails,
    bookingId: booking.id,
    amount: booking.amount,
    paymentStatus: booking.paymentStatus,
  }
})
