import type { CustomerProfile } from '../types/customer.types'

export interface CustomerProfileDemo extends CustomerProfile {
  createdAt: string
}

export const customerProfileDemo: CustomerProfileDemo = {
  id: 'DEMO-CUSTOMER-001',
  fullName: 'ParkEase Demo Customer',
  email: 'customer.demo@example.test',
  phoneNumber: '+91 90000 00000',
  createdAt: '2025-01-15T00:00:00+05:30',
}
