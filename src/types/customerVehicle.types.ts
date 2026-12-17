export type CustomerVehicleType = 'car' | 'motorcycle' | 'other'

export interface CustomerVehicle {
  id: string
  label: string
  registrationNumber: string
  type: CustomerVehicleType
}

export interface CreateCustomerVehicleRequest {
  label: string
  registrationNumber: string
  type: CustomerVehicleType
}
