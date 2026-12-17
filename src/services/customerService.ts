import type { CustomerProfile } from '../types/customer.types'

export interface CustomerService {
  getProfile(): Promise<CustomerProfile>
  updateProfile(profile: CustomerProfile): Promise<CustomerProfile>
}
