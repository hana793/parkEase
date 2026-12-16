export const OWNER_COMMISSION_RATE = 0.1

export interface OwnerEarningsBreakdown {
  grossBookingValue: number
  commission: number
  refunds: number
  ownerEarnings: number
}

export function calculateOwnerEarnings(
  grossBookingValue: number,
  refundAmount: number,
): OwnerEarningsBreakdown {
  const commissionableAmount = Math.max(0, grossBookingValue - refundAmount)
  const commission = commissionableAmount * OWNER_COMMISSION_RATE

  return {
    grossBookingValue,
    commission,
    refunds: refundAmount,
    ownerEarnings: grossBookingValue - commission - refundAmount,
  }
}
