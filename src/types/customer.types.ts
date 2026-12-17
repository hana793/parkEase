export interface CustomerProfile {
  id: string
  fullName: string
  email: string
  phoneNumber?: string
}

export interface ParkingListing {
  id: string
  name: string
  address: string
  hourlyRate: number
  dailyRate?: number
  parkingType?: string
  imageUrl?: string
  imageAlt?: string
  availableSpaces?: number
  distanceKm?: number
  rating?: number
}

export interface ParkingImage {
  src: string
  alt: string
}

export interface ParkingSearchCriteria {
  query: string
  startsAt?: string
  endsAt?: string
}

export type ParkingSortOrder = 'relevance' | 'price' | 'distance'

export interface ParkingFilters {
  maximumHourlyRate?: number
  coveredOnly: boolean
  sortBy: ParkingSortOrder
}
