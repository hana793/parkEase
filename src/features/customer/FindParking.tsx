import { useMemo, useRef, useState, type KeyboardEvent, type FormEvent } from 'react'
import {
  ArrowDownUp,
  MapPin,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import ParkingFilters from '../../components/customer/ParkingFilters'
import ParkingCard from '../../components/customer/ParkingCard'
import { customerHomeParkingSamples } from '../../data/customerHomeMockData'
import type {
  CustomerParkingFilters,
  CustomerParkingSortOrder,
} from '../../types/customerSearch.types'
import {
  filterCustomerParkingSamples,
  getCustomerParkingSuggestions,
  getSupportedCustomerParkingTypes,
  sortCustomerParkingSamples,
  validateCustomerParkingSearch,
  type CustomerParkingSuggestion,
} from './parkingSearchUtils'
import { getCurrentTimeInIndia, getTodayInIndia } from '../../utils/customerBookingDateTime'

const defaultParkingFilters: CustomerParkingFilters = {
  parkingTypes: [],
}

const fieldClassName =
  'min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#0F172A] shadow-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100'

const searchParameterNames = [
  'location',
  'arrivalDate',
  'arrivalTime',
  'departureDate',
  'departureTime',
] as const

function FindParking() {
  const [searchParams, setSearchParams] = useSearchParams()
  const locationInputRef = useRef<HTMLInputElement>(null)
  const [destination, setDestination] = useState(() => searchParams.get('location') ?? '')
  const [arrivalDate, setArrivalDate] = useState(() => searchParams.get('arrivalDate') ?? '')
  const [arrivalTime, setArrivalTime] = useState(() => searchParams.get('arrivalTime') ?? '')
  const [departureDate, setDepartureDate] = useState(() => searchParams.get('departureDate') ?? '')
  const [departureTime, setDepartureTime] = useState(() => searchParams.get('departureTime') ?? '')
  const [appliedDestination, setAppliedDestination] = useState(
    () => searchParams.get('location') ?? '',
  )
  const [suggestionsOpen, setSuggestionsOpen] = useState(false)
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1)
  const [validationMessage, setValidationMessage] = useState('')
  const [filters, setFilters] = useState<CustomerParkingFilters>(defaultParkingFilters)
  const [sortOrder, setSortOrder] = useState<CustomerParkingSortOrder>('recommended')

  const today = getTodayInIndia()
  const earliestArrivalTime = arrivalDate === today ? getCurrentTimeInIndia() : undefined
  const earliestDepartureTime = arrivalDate === departureDate ? arrivalTime : undefined
  const suggestions = useMemo(
    () => getCustomerParkingSuggestions(destination),
    [destination],
  )
  const matchingParking = useMemo(
    () => filterCustomerParkingSamples(appliedDestination, filters),
    [appliedDestination, filters],
  )
  const sortedParking = useMemo(
    () => sortCustomerParkingSamples(matchingParking, sortOrder),
    [matchingParking, sortOrder],
  )
  const supportedParkingTypes = useMemo(
    () => getSupportedCustomerParkingTypes(),
    [],
  )
  const hasInvalidPriceRange = (
    (filters.minimumHourlyPrice !== undefined && filters.minimumHourlyPrice < 0)
    || (filters.maximumHourlyPrice !== undefined && filters.maximumHourlyPrice < 0)
    || (
      filters.minimumHourlyPrice !== undefined
      && filters.maximumHourlyPrice !== undefined
      && filters.minimumHourlyPrice > filters.maximumHourlyPrice
    )
  )
  const activeFilterCount = (
    Number(filters.parkingTypes.length > 0)
    + Number(filters.minimumHourlyPrice !== undefined)
    + Number(filters.maximumHourlyPrice !== undefined)
  )

  function chooseSuggestion(suggestion: CustomerParkingSuggestion) {
    setDestination(suggestion.value)
    setSuggestionsOpen(false)
    setActiveSuggestionIndex(-1)
    setValidationMessage('')
    locationInputRef.current?.focus()
  }

  function handleLocationKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') {
      setSuggestionsOpen(false)
      setActiveSuggestionIndex(-1)
      return
    }

    if (!suggestionsOpen || suggestions.length === 0) {
      return
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveSuggestionIndex((index) => (index + 1) % suggestions.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveSuggestionIndex((index) => (
        index <= 0 ? suggestions.length - 1 : index - 1
      ))
    } else if (event.key === 'Enter' && activeSuggestionIndex >= 0) {
      event.preventDefault()
      chooseSuggestion(suggestions[activeSuggestionIndex])
    }
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedDestination = destination.trim()
    const validation = validateCustomerParkingSearch({
      destination: trimmedDestination,
      arrivalDate,
      arrivalTime,
      departureDate,
      departureTime,
    })

    if (validation) {
      setValidationMessage(validation)
      return
    }

    setValidationMessage('')
    setSuggestionsOpen(false)
    setActiveSuggestionIndex(-1)
    setAppliedDestination(trimmedDestination)

    const nextSearchParams = new URLSearchParams(searchParams)
    for (const parameter of searchParameterNames) {
      nextSearchParams.delete(parameter)
    }
    if (trimmedDestination) nextSearchParams.set('location', trimmedDestination)
    if (arrivalDate) nextSearchParams.set('arrivalDate', arrivalDate)
    if (arrivalTime) nextSearchParams.set('arrivalTime', arrivalTime)
    if (departureDate) nextSearchParams.set('departureDate', departureDate)
    if (departureTime) nextSearchParams.set('departureTime', departureTime)
    setSearchParams(nextSearchParams, { replace: true })
  }

  function clearSearch() {
    setDestination('')
    setAppliedDestination('')
    setArrivalDate('')
    setArrivalTime('')
    setDepartureDate('')
    setDepartureTime('')
    setSuggestionsOpen(false)
    setActiveSuggestionIndex(-1)
    setValidationMessage('')
    setFilters(defaultParkingFilters)
    setSortOrder('recommended')

    const nextSearchParams = new URLSearchParams(searchParams)
    for (const parameter of searchParameterNames) {
      nextSearchParams.delete(parameter)
    }
    setSearchParams(nextSearchParams, { replace: true })
  }

  function clearAllFilters() {
    setFilters(defaultParkingFilters)
    setSortOrder('recommended')
  }

  function handleSortChange(value: string) {
    if (
      value === 'recommended'
      || value === 'price-low-to-high'
      || value === 'price-high-to-low'
      || value === 'name-a-to-z'
    ) {
      setSortOrder(value)
    }
  }

  const activeSuggestionId = activeSuggestionIndex >= 0
    ? `parking-location-suggestion-${activeSuggestionIndex}`
    : undefined

  return (
    <div className="space-y-8 pb-6 sm:space-y-10">
      <header className="rounded-3xl bg-gradient-to-br from-blue-50 via-white to-sky-100 px-5 py-7 sm:px-8 sm:py-9">
        <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 shadow-sm">
          <MapPin aria-hidden="true" size={14} />
          Customer parking discovery
        </p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
          Find parking
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#64748B] sm:text-base">
          Search sample parking locations by property name, area, or city. Add dates to check your intended visit window.
        </p>
      </header>

      <section
        aria-labelledby="parking-search-heading"
        className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
      >
        <div className="mb-5 flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
            <SlidersHorizontal aria-hidden="true" size={20} />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-[#0F172A]" id="parking-search-heading">
              Search parking
            </h2>
            <p className="mt-1 text-sm text-[#64748B]">
              A destination is required. Dates and times are optional, but must be complete when used.
            </p>
          </div>
        </div>

        <form className="space-y-4" noValidate onSubmit={handleSearchSubmit}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(240px,1.5fr)_repeat(4,minmax(130px,1fr))]">
            <div className="relative min-w-0 sm:col-span-2 lg:col-span-1">
              <label className="block text-sm font-medium text-slate-700" htmlFor="find-parking-destination">
                Destination
              </label>
              <div className="relative mt-1.5">
                <MapPin
                  aria-hidden="true"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={18}
                />
                <input
                  aria-activedescendant={activeSuggestionId}
                  aria-autocomplete="list"
                  aria-controls="parking-location-suggestions"
                  aria-expanded={suggestionsOpen && suggestions.length > 0}
                  autoComplete="off"
                  className={`${fieldClassName} pl-10`}
                  id="find-parking-destination"
                  onBlur={() => setSuggestionsOpen(false)}
                  onChange={(event) => {
                    setDestination(event.target.value)
                    setSuggestionsOpen(true)
                    setActiveSuggestionIndex(-1)
                    setValidationMessage('')
                  }}
                  onFocus={() => setSuggestionsOpen(true)}
                  onKeyDown={handleLocationKeyDown}
                  placeholder="Property, area or city"
                  ref={locationInputRef}
                  required
                  role="combobox"
                  type="search"
                  value={destination}
                />
              </div>
              <ul
                className="absolute z-20 mt-2 max-h-64 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10"
                hidden={!suggestionsOpen || suggestions.length === 0}
                id="parking-location-suggestions"
                role="listbox"
              >
                {suggestions.map((suggestion, index) => (
                  <li key={`${suggestion.kind}-${suggestion.value}`}>
                    <button
                      aria-selected={activeSuggestionIndex === index}
                      className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-lg px-3 text-left text-sm ${
                        activeSuggestionIndex === index
                          ? 'bg-blue-50 text-blue-800'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                      id={`parking-location-suggestion-${index}`}
                      onClick={() => chooseSuggestion(suggestion)}
                      onMouseDown={(event) => event.preventDefault()}
                      role="option"
                      type="button"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <MapPin aria-hidden="true" className="shrink-0 text-slate-400" size={16} />
                        <span className="truncate">{suggestion.value}</span>
                      </span>
                      <span className="shrink-0 text-xs text-slate-400">{suggestion.kind}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <label className="block min-w-0 text-sm font-medium text-slate-700" htmlFor="find-arrival-date">
              Arrival date
              <input
                className={`${fieldClassName} mt-1.5`}
                id="find-arrival-date"
                min={today}
                onChange={(event) => {
                  setArrivalDate(event.target.value)
                  if (departureDate && event.target.value > departureDate) {
                    setDepartureDate(event.target.value)
                  }
                  setValidationMessage('')
                }}
                type="date"
                value={arrivalDate}
              />
            </label>
            <label className="block min-w-0 text-sm font-medium text-slate-700" htmlFor="find-arrival-time">
              Arrival time
              <input
                className={`${fieldClassName} mt-1.5`}
                id="find-arrival-time"
                min={earliestArrivalTime}
                onChange={(event) => {
                  setArrivalTime(event.target.value)
                  setValidationMessage('')
                }}
                type="time"
                value={arrivalTime}
              />
            </label>
            <label className="block min-w-0 text-sm font-medium text-slate-700" htmlFor="find-departure-date">
              Departure date
              <input
                className={`${fieldClassName} mt-1.5`}
                id="find-departure-date"
                min={arrivalDate || today}
                onChange={(event) => {
                  setDepartureDate(event.target.value)
                  setValidationMessage('')
                }}
                type="date"
                value={departureDate}
              />
            </label>
            <label className="block min-w-0 text-sm font-medium text-slate-700" htmlFor="find-departure-time">
              Departure time
              <input
                className={`${fieldClassName} mt-1.5`}
                id="find-departure-time"
                min={earliestDepartureTime}
                onChange={(event) => {
                  setDepartureTime(event.target.value)
                  setValidationMessage('')
                }}
                type="time"
                value={departureTime}
              />
            </label>
          </div>

          {validationMessage && (
            <p
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
              id="parking-search-error"
              role="alert"
            >
              {validationMessage}
            </p>
          )}

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              type="submit"
            >
              <Search aria-hidden="true" size={17} />
              Search parking
            </button>
            <button
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              onClick={clearSearch}
              type="button"
            >
              <X aria-hidden="true" size={16} />
              Clear filters
            </button>
          </div>
        </form>
      </section>

      <section aria-labelledby="parking-results-heading">
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-4">
          <div>
            <p className="text-sm font-semibold text-blue-700">Development sample data</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0F172A]" id="parking-results-heading">
              Parking locations
            </h2>
            <p className="mt-2 text-sm text-[#64748B]" role="status" aria-live="polite">
              {matchingParking.length} sample {matchingParking.length === 1 ? 'location' : 'locations'}
              {appliedDestination ? ` matching “${appliedDestination}”` : ' shown'}
            </p>
          </div>
          <div className="grid min-w-0 gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-start">
            <ParkingFilters
              activeFilterCount={activeFilterCount}
              filters={filters}
              onChange={setFilters}
              onClearAll={clearAllFilters}
              parkingTypes={supportedParkingTypes}
            />
            <label
              className="block min-w-0 text-sm font-medium text-slate-700 md:min-w-56"
              htmlFor="parking-sort-order"
            >
              Sort results
              <span className="relative mt-1.5 block">
                <ArrowDownUp
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={16}
                />
                <select
                  className={`${fieldClassName} appearance-none pl-9 pr-9`}
                  id="parking-sort-order"
                  onChange={(event) => handleSortChange(event.target.value)}
                  value={sortOrder}
                >
                  <option value="recommended">Recommended</option>
                  <option value="price-low-to-high">Price: Low to High</option>
                  <option value="price-high-to-low">Price: High to Low</option>
                  <option value="name-a-to-z">Name: A to Z</option>
                </select>
              </span>
            </label>
          </div>
          <p className="inline-flex items-center gap-2 text-xs leading-5 text-slate-500">
            <ArrowDownUp aria-hidden="true" className="shrink-0" size={15} />
            Names, photos, amenities, parking types, and prices are fictional examples. No live availability or customer reviews are shown.
          </p>
        </div>

        {hasInvalidPriceRange ? (
          <div
            className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900"
            role="alert"
          >
            Enter a non-negative price range where the minimum is not greater than the maximum.
          </div>
        ) : customerHomeParkingSamples.length === 0 ? (
          <div
            className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800"
            role="alert"
          >
            Sample parking data is not available right now.
          </div>
        ) : sortedParking.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
              <MapPin aria-hidden="true" size={23} />
            </span>
            <h3 className="mt-4 text-lg font-semibold text-[#0F172A]">No sample locations found</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#64748B]">
              Try a property name, area, or city from the sample data, or clear your filters to see all examples.
            </p>
            <button
              className="mt-5 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg text-sm font-semibold text-blue-700 hover:text-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              onClick={clearSearch}
              type="button"
            >
              <X aria-hidden="true" size={16} />
              Clear search
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {sortedParking.map((parking) => (
              <ParkingCard
                amenities={parking.amenities}
                key={parking.id}
                parking={parking}
                sampleLabel="Development sample"
              />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default FindParking
