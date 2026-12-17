import { customerHomeParkingSamples } from '../../data/customerHomeMockData'
import type { CustomerParkingFilters, CustomerParkingSortOrder } from '../../types/customerSearch.types'
import { validateBookingDateTime } from '../../utils/customerBookingDateTime'

export interface CustomerParkingSuggestion {
  value: string
  kind: 'Property' | 'Area' | 'City'
}

export interface CustomerParkingSearchValues {
  destination: string
  arrivalDate: string
  arrivalTime: string
  departureDate: string
  departureTime: string
}

export function getCustomerParkingSuggestions(query: string): CustomerParkingSuggestion[] {
  const allSuggestions = customerHomeParkingSamples.flatMap((parking) => [
    { value: parking.name, kind: 'Property' as const },
    { value: parking.area, kind: 'Area' as const },
    { value: parking.city, kind: 'City' as const },
  ])
  const uniqueSuggestions = allSuggestions.filter((suggestion, index, suggestions) => (
    suggestions.findIndex((candidate) => (
      candidate.kind === suggestion.kind
      && candidate.value.toLocaleLowerCase() === suggestion.value.toLocaleLowerCase()
    )) === index
  ))
  const normalizedQuery = query.trim().toLocaleLowerCase()

  return uniqueSuggestions
    .filter((suggestion) => (
      !normalizedQuery || suggestion.value.toLocaleLowerCase().includes(normalizedQuery)
    ))
    .slice(0, 7)
}

export function getSupportedCustomerParkingTypes(): string[] {
  return [...new Set(customerHomeParkingSamples.map((parking) => parking.parkingType))]
    .sort((left, right) => left.localeCompare(right))
}

export function filterCustomerParkingSamples(
  query: string,
  filters: CustomerParkingFilters,
) {
  const normalizedQuery = query.trim().toLocaleLowerCase()
  return customerHomeParkingSamples.filter((parking) => (
    (!normalizedQuery
      || [parking.name, parking.area, parking.city, parking.address]
        .some((value) => value.toLocaleLowerCase().includes(normalizedQuery)))
    && (filters.parkingTypes.length === 0 || filters.parkingTypes.includes(parking.parkingType))
    && (filters.minimumHourlyPrice === undefined || parking.hourlyRate >= filters.minimumHourlyPrice)
    && (filters.maximumHourlyPrice === undefined || parking.hourlyRate <= filters.maximumHourlyPrice)
  ))
}

export function sortCustomerParkingSamples<T extends { name: string; hourlyRate: number }>(
  parkingSamples: T[],
  sortOrder: CustomerParkingSortOrder,
): T[] {
  if (sortOrder === 'recommended') {
    return parkingSamples
  }

  return [...parkingSamples].sort((left, right) => {
    if (sortOrder === 'price-low-to-high') {
      return left.hourlyRate - right.hourlyRate
    }
    if (sortOrder === 'price-high-to-low') {
      return right.hourlyRate - left.hourlyRate
    }
    return left.name.localeCompare(right.name, undefined, { sensitivity: 'base' })
  })
}

export function validateCustomerParkingSearch({
  destination,
  arrivalDate,
  arrivalTime,
  departureDate,
  departureTime,
}: CustomerParkingSearchValues): string | null {
  if (!destination) {
    return 'Enter a property name, area, or city to search.'
  }

  const values = [arrivalDate, arrivalTime, departureDate, departureTime]
  if (values.every((value) => !value)) {
    return null
  }

  const errors = validateBookingDateTime({
    arrivalDate,
    arrivalTime,
    departureDate,
    departureTime,
  })

  return errors.arrivalDate
    ?? errors.arrivalTime
    ?? errors.departureDate
    ?? errors.departureTime
    ?? null
}
