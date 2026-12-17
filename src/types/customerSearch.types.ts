export interface CustomerParkingFilters {
  parkingTypes: string[]
  minimumHourlyPrice?: number
  maximumHourlyPrice?: number
}

export type CustomerParkingSortOrder =
  | 'recommended'
  | 'price-low-to-high'
  | 'price-high-to-low'
  | 'name-a-to-z'
