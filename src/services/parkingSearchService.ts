import type {
  ParkingFilters,
  ParkingListing,
  ParkingSearchCriteria,
} from '../types/customer.types'

export interface ParkingSearchService {
  search(
    criteria: ParkingSearchCriteria,
    filters: ParkingFilters,
  ): Promise<ParkingListing[]>
}
