import { ChevronDown, SlidersHorizontal, X } from 'lucide-react'
import type { CustomerParkingFilters } from '../../types/customerSearch.types'

interface ParkingFiltersProps {
  filters: CustomerParkingFilters
  parkingTypes: string[]
  activeFilterCount: number
  onChange: (filters: CustomerParkingFilters) => void
  onClearAll: () => void
}

function ParkingFilters({
  filters,
  parkingTypes,
  activeFilterCount,
  onChange,
  onClearAll,
}: ParkingFiltersProps) {
  function toggleParkingType(parkingType: string) {
    const isSelected = filters.parkingTypes.includes(parkingType)
    onChange({
      ...filters,
      parkingTypes: isSelected
        ? filters.parkingTypes.filter((selectedType) => selectedType !== parkingType)
        : [...filters.parkingTypes, parkingType],
    })
  }

  function setPriceFilter(
    field: 'minimumHourlyPrice' | 'maximumHourlyPrice',
    value: string,
  ) {
    onChange({
      ...filters,
      [field]: value === '' ? undefined : Number(value),
    })
  }

  return (
    <div className="min-w-0">
      <details className="group rounded-2xl border border-[#E2E8F0] bg-white">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-[#0F172A] transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 [&::-webkit-details-marker]:hidden">
          <span className="flex min-w-0 items-center gap-2">
            <SlidersHorizontal aria-hidden="true" className="shrink-0 text-blue-700" size={18} />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
                {activeFilterCount} active
              </span>
            )}
          </span>
          <ChevronDown
            aria-hidden="true"
            className="shrink-0 text-slate-400 transition-transform group-open:rotate-180"
            size={18}
          />
        </summary>

        <div className="grid gap-5 border-t border-slate-100 p-4 sm:grid-cols-2 sm:p-5">
          <fieldset className="min-w-0">
            <legend className="text-sm font-semibold text-[#0F172A]">Parking type</legend>
            <div className="flex justify-end">
              {filters.parkingTypes.length > 0 && (
                <button
                  className="min-h-8 rounded px-2 text-xs font-semibold text-blue-700 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                  onClick={() => onChange({ ...filters, parkingTypes: [] })}
                  type="button"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="mt-2 space-y-1">
              {parkingTypes.map((parkingType) => (
                <label
                  className="flex min-h-10 items-center gap-3 rounded-lg px-2 text-sm text-slate-700 hover:bg-slate-50"
                  key={parkingType}
                >
                  <input
                    checked={filters.parkingTypes.includes(parkingType)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                    onChange={() => toggleParkingType(parkingType)}
                    type="checkbox"
                  />
                  {parkingType}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="min-w-0">
            <legend className="text-sm font-semibold text-[#0F172A]">Hourly price range</legend>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              <label className="block min-w-0 text-xs font-medium text-slate-600" htmlFor="minimum-hourly-price">
                Minimum
                <span className="mt-1 flex items-center gap-2">
                  <input
                    aria-label="Minimum hourly price"
                    className="min-h-10 min-w-0 flex-1 rounded-lg border border-slate-200 px-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    min="0"
                    onChange={(event) => setPriceFilter('minimumHourlyPrice', event.target.value)}
                    placeholder="No minimum"
                    type="number"
                    value={filters.minimumHourlyPrice ?? ''}
                  />
                  {filters.minimumHourlyPrice !== undefined && (
                    <button
                      aria-label="Clear minimum hourly price"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-blue-600"
                      onClick={() => onChange({ ...filters, minimumHourlyPrice: undefined })}
                      type="button"
                    >
                      <X aria-hidden="true" size={16} />
                    </button>
                  )}
                </span>
              </label>
              <label className="block min-w-0 text-xs font-medium text-slate-600" htmlFor="maximum-hourly-price">
                Maximum
                <span className="mt-1 flex items-center gap-2">
                  <input
                    aria-label="Maximum hourly price"
                    className="min-h-10 min-w-0 flex-1 rounded-lg border border-slate-200 px-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    min="0"
                    onChange={(event) => setPriceFilter('maximumHourlyPrice', event.target.value)}
                    placeholder="No maximum"
                    type="number"
                    value={filters.maximumHourlyPrice ?? ''}
                  />
                  {filters.maximumHourlyPrice !== undefined && (
                    <button
                      aria-label="Clear maximum hourly price"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-blue-600"
                      onClick={() => onChange({ ...filters, maximumHourlyPrice: undefined })}
                      type="button"
                    >
                      <X aria-hidden="true" size={16} />
                    </button>
                  )}
                </span>
              </label>
            </div>
          </fieldset>
        </div>
      </details>

      {activeFilterCount > 0 && (
        <button
          className="mt-2 inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          onClick={onClearAll}
          type="button"
        >
          <X aria-hidden="true" size={16} />
          Clear all filters
        </button>
      )}
    </div>
  )
}

export default ParkingFilters
