const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
})

const compactInrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  notation: 'compact',
  maximumFractionDigits: 1,
})

export function formatCurrency(amount: number): string {
  return inrFormatter.format(amount)
}

export function formatCompactCurrency(amount: number): string {
  return compactInrFormatter.format(amount)
}