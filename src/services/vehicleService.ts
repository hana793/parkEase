import type {
  CreateCustomerVehicleRequest,
  CustomerVehicle,
} from '../types/customerVehicle.types'

export interface VehicleService {
  listVehicles(): Promise<CustomerVehicle[]>
  addVehicle(vehicle: CreateCustomerVehicleRequest): Promise<CustomerVehicle>
  removeVehicle(vehicleId: string): Promise<void>
}
