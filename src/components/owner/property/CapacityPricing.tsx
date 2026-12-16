import { useMemo } from 'react'
import { ArrowDownToLine, CircleHelp } from 'lucide-react'
import type { PropertyCapacityPricing } from '../../../types/property.types'
import { formatCurrency } from '../../../utils/formatCurrency'
import type { PropertyValidationErrors } from '../../../utils/propertyValidation'
import PropertyField, { PROPERTY_INPUT_CLASS } from './PropertyField'

interface CapacityPricingProps {
  value: PropertyCapacityPricing
  errors: PropertyValidationErrors
  onChange: (value: PropertyCapacityPricing) => void
}

const previewDurations = [1, 2, 4, 8]

function toPaise(value: string): number {
  const [wholeUnits, fraction = ''] = value.split('.')
  if (!wholeUnits || !/^\d+$/.test(wholeUnits) || !/^\d*$/.test(fraction)) {
    return 0
  }

  const paise = BigInt(wholeUnits) * 100n + BigInt(fraction.padEnd(2, '0'))
  return paise <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(paise) : 0
}

function getPreviewPrice(durationHours: number, hourlyRatePaise: number, dailyRatePaise: number): number {
  let remainingHours = durationHours
  let totalPaise = 0

  while (remainingHours >= 24) {
    totalPaise += dailyRatePaise > 0 ? dailyRatePaise : hourlyRatePaise * 24
    remainingHours -= 24
  }

  if (remainingHours > 0) {
    const hourlyTotal = hourlyRatePaise * remainingHours
    totalPaise += dailyRatePaise > 0
      ? Math.min(hourlyTotal, dailyRatePaise)
      : hourlyTotal
  }

  return totalPaise
}

function CapacityPricing({ value, errors, onChange }: CapacityPricingProps) {
  const totalSpaces = Number(value.totalPhysicalSpaces)
  const allocatedSpaces = Number(value.allocatedSpaces)
  const offlineSpaces = Number.isFinite(totalSpaces) && Number.isFinite(allocatedSpaces)
    ? Math.max(0, totalSpaces - allocatedSpaces)
    : 0
  const allocatedPercent = totalSpaces > 0 && Number.isFinite(totalSpaces)
    ? Math.min(100, Math.max(0, (allocatedSpaces / totalSpaces) * 100))
    : 0
  const hourlyRatePaise = useMemo(() => toPaise(value.hourlyPrice), [value.hourlyPrice])
  const dailyRatePaise = useMemo(() => toPaise(value.dailyPrice), [value.dailyPrice])

  function update<K extends keyof PropertyCapacityPricing>(
    key: K,
    nextValue: PropertyCapacityPricing[K],
  ) {
    onChange({ ...value, [key]: nextValue })
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Capacity &amp; Pricing</h2>
        <p className="mt-1 text-sm text-slate-500">
          ParkEase uses pooled capacity. Individual spaces are not assigned at this stage.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <PropertyField
          error={errors['capacity.totalPhysicalSpaces']}
          id="total-spaces"
          label="Total physical parking spaces"
          required
        >
          <input
            aria-describedby={errors['capacity.totalPhysicalSpaces'] ? 'total-spaces-error' : undefined}
            aria-invalid={Boolean(errors['capacity.totalPhysicalSpaces'])}
            className={PROPERTY_INPUT_CLASS}
            id="total-spaces"
            min="1"
            onChange={(event) => update('totalPhysicalSpaces', event.currentTarget.value)}
            placeholder="e.g. 100"
            step="1"
            type="number"
            value={value.totalPhysicalSpaces}
          />
        </PropertyField>

        <PropertyField
          error={errors['capacity.allocatedSpaces']}
          id="allocated-spaces"
          label="Spaces allocated to ParkEase"
          required
        >
          <input
            aria-describedby={errors['capacity.allocatedSpaces'] ? 'allocated-spaces-error' : undefined}
            aria-invalid={Boolean(errors['capacity.allocatedSpaces'])}
            className={PROPERTY_INPUT_CLASS}
            id="allocated-spaces"
            min="1"
            onChange={(event) => update('allocatedSpaces', event.currentTarget.value)}
            placeholder="e.g. 30"
            step="1"
            type="number"
            value={value.allocatedSpaces}
          />
        </PropertyField>

        <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4 md:col-span-2">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-blue-600">
              <ArrowDownToLine aria-hidden="true" size={18} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-slate-800">Offline parking spaces</p>
                  <p className="mt-0.5 text-xs text-slate-500">Automatically kept outside ParkEase reservations</p>
                </div>
                <span className="text-xl font-semibold text-slate-900">{offlineSpaces}</span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white">
                <div
                  aria-label={`${allocatedPercent.toFixed(0)} percent allocated to ParkEase`}
                  aria-valuemax={100}
                  aria-valuemin={0}
                  aria-valuenow={allocatedPercent}
                  className="h-full rounded-full bg-blue-600 transition-[width] duration-300"
                  role="progressbar"
                  style={{ width: `${allocatedPercent}%` }}
                />
              </div>
              <p className="mt-1.5 text-right text-xs font-medium text-blue-700">
                {allocatedPercent.toFixed(0)}% allocated to ParkEase
              </p>
            </div>
          </div>
          {errors['capacity.offlineSpaces'] && (
            <p className="mt-2 text-xs text-red-600" role="alert">{errors['capacity.offlineSpaces']}</p>
          )}
        </div>

        <PropertyField
          error={errors['capacity.hourlyPrice']}
          hint="Enter a rupee amount with up to 2 decimal places."
          id="hourly-price"
          label="Hourly parking price (INR)"
          required
        >
          <div className="relative">
            <span aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">₹</span>
            <input
              aria-describedby={errors['capacity.hourlyPrice'] ? 'hourly-price-error' : undefined}
              aria-invalid={Boolean(errors['capacity.hourlyPrice'])}
              className={`${PROPERTY_INPUT_CLASS} pl-8`}
              id="hourly-price"
              inputMode="decimal"
              min="0.01"
              onChange={(event) => update('hourlyPrice', event.currentTarget.value)}
              placeholder="40.00"
              step="0.01"
              type="number"
              value={value.hourlyPrice}
            />
          </div>
        </PropertyField>

        <PropertyField
          error={errors['capacity.dailyPrice']}
          hint="Optional. Used as a cap for each 24-hour booking window."
          id="daily-price"
          label="Daily parking price (INR)"
        >
          <div className="relative">
            <span aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">₹</span>
            <input
              aria-describedby={errors['capacity.dailyPrice'] ? 'daily-price-error' : undefined}
              aria-invalid={Boolean(errors['capacity.dailyPrice'])}
              className={`${PROPERTY_INPUT_CLASS} pl-8`}
              id="daily-price"
              inputMode="decimal"
              min="0.01"
              onChange={(event) => update('dailyPrice', event.currentTarget.value)}
              placeholder="Optional"
              step="0.01"
              type="number"
              value={value.dailyPrice}
            />
          </div>
        </PropertyField>

        <PropertyField
          error={errors['capacity.minimumBookingHours']}
          id="minimum-booking-duration"
          label="Minimum booking duration (hours)"
          required
        >
          <input
            aria-describedby={errors['capacity.minimumBookingHours'] ? 'minimum-booking-duration-error' : undefined}
            aria-invalid={Boolean(errors['capacity.minimumBookingHours'])}
            className={PROPERTY_INPUT_CLASS}
            id="minimum-booking-duration"
            min="1"
            onChange={(event) => update('minimumBookingHours', event.currentTarget.value)}
            step="1"
            type="number"
            value={value.minimumBookingHours}
          />
        </PropertyField>

        <PropertyField
          error={errors['capacity.maximumBookingHours']}
          id="maximum-booking-duration"
          label="Maximum booking duration (hours)"
          required
        >
          <input
            aria-describedby={errors['capacity.maximumBookingHours'] ? 'maximum-booking-duration-error' : undefined}
            aria-invalid={Boolean(errors['capacity.maximumBookingHours'])}
            className={PROPERTY_INPUT_CLASS}
            id="maximum-booking-duration"
            min="1"
            onChange={(event) => update('maximumBookingHours', event.currentTarget.value)}
            step="1"
            type="number"
            value={value.maximumBookingHours}
          />
        </PropertyField>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
        <div className="flex items-center gap-2">
          <CircleHelp aria-hidden="true" className="text-blue-600" size={17} />
          <h3 className="text-sm font-semibold text-slate-800">Live pricing preview</h3>
        </div>
        <p className="mt-1 text-xs leading-5 text-slate-500">
          Hourly pricing is used for shorter stays. When a daily rate is set, each 24-hour window is capped at that rate; remaining hours are billed hourly.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {previewDurations.map((hours) => (
            <div className="rounded-lg border border-slate-200 bg-white px-3 py-2.5" key={hours}>
              <p className="text-xs text-slate-500">{hours} {hours === 1 ? 'hour' : 'hours'}</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {formatCurrency(getPreviewPrice(hours, hourlyRatePaise, dailyRatePaise) / 100)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default CapacityPricing
