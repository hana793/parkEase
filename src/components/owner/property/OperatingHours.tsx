import { CalendarClock, Clock3, Copy, Moon, Sun } from 'lucide-react'
import type { PropertyOperatingDay, PropertyOperatingHours } from '../../../types/property.types'
import type { PropertyValidationErrors } from '../../../utils/propertyValidation'
import PropertyField, { PROPERTY_INPUT_CLASS } from './PropertyField'

interface OperatingHoursProps {
  value: PropertyOperatingHours
  amenities: string[]
  errors: PropertyValidationErrors
  onChange: (value: PropertyOperatingHours) => void
}

function OperatingHours({ value, amenities, errors, onChange }: OperatingHoursProps) {
  function update<K extends keyof PropertyOperatingHours>(
    key: K,
    nextValue: PropertyOperatingHours[K],
  ) {
    onChange({ ...value, [key]: nextValue })
  }

  function updateDay(dayName: PropertyOperatingDay['day'], nextDay: Partial<PropertyOperatingDay>) {
    update(
      'schedule',
      value.schedule.map((day) => day.day === dayName ? { ...day, ...nextDay } : day),
    )
  }

  function copyMondayScheduleToAllDays() {
    const monday = value.schedule.find((day) => day.day === 'Monday')
    if (!monday) {
      return
    }

    update(
      'schedule',
      value.schedule.map((day) => ({
        ...day,
        isOpen: monday.isOpen,
        openingTime: monday.openingTime,
        closingTime: monday.closingTime,
      })),
    )
  }

  function copySaturdayToSunday() {
    const saturday = value.schedule.find((day) => day.day === 'Saturday')
    if (!saturday) {
      return
    }

    update(
      'schedule',
      value.schedule.map((day) => day.day === 'Sunday'
        ? {
          ...day,
          isOpen: saturday.isOpen,
          openingTime: saturday.openingTime,
          closingTime: saturday.closingTime,
        }
        : day),
    )
  }

  const is247AccessSelected = amenities.includes('24/7 Access')

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Operating Hours &amp; Rules</h2>
        <p className="mt-1 text-sm text-slate-500">
          Set the times drivers can enter and any property-specific instructions.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <button
          aria-pressed={value.open24Hours}
          className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
            value.open24Hours
              ? 'border-blue-300 bg-blue-50 text-blue-700'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
          onClick={() => update('open24Hours', true)}
          type="button"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white">
            <Clock3 aria-hidden="true" size={18} />
          </span>
          <span>
            <span className="block text-sm font-semibold">Open 24/7</span>
            <span className="mt-0.5 block text-xs text-slate-500">Access is available all day, every day</span>
          </span>
        </button>
        <button
          aria-pressed={!value.open24Hours}
          className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
            !value.open24Hours
              ? 'border-blue-300 bg-blue-50 text-blue-700'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
          onClick={() => update('open24Hours', false)}
          type="button"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white">
            <CalendarClock aria-hidden="true" size={18} />
          </span>
          <span>
            <span className="block text-sm font-semibold">Custom operating hours</span>
            <span className="mt-0.5 block text-xs text-slate-500">Set a schedule for each day of the week</span>
          </span>
        </button>
      </div>

      {errors['operatingHours.open24Hours'] && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800" role="alert">
          {errors['operatingHours.open24Hours']}
        </p>
      )}

      {value.open24Hours ? (
        <div className="flex items-start gap-3 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <Sun aria-hidden="true" className="mt-0.5 shrink-0" size={17} />
          <p>Drivers can access the property at any time. This matches the 24/7 Access amenity when selected.</p>
        </div>
      ) : (
        <section className="rounded-xl border border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-800">Weekly schedule</h3>
              <p className="mt-1 text-xs text-slate-500">Closing times at or before opening are treated as the following day.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                onClick={copyMondayScheduleToAllDays}
                type="button"
              >
                <Copy aria-hidden="true" size={13} />
                Apply Monday to all
              </button>
              <button
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                onClick={copySaturdayToSunday}
                type="button"
              >
                <Moon aria-hidden="true" size={13} />
                Match Sunday to Saturday
              </button>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {value.schedule.map((day) => {
              const closesNextDay = day.isOpen
                && day.openingTime !== day.closingTime
                && day.closingTime < day.openingTime
              const dayError = errors[`operatingHours.${day.day}`]

              return (
                <div className="grid gap-3 p-4 sm:grid-cols-[minmax(100px,0.8fr)_minmax(115px,1fr)_minmax(115px,1fr)] sm:items-center" key={day.day}>
                  <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
                    <input
                      checked={day.isOpen}
                      className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      onChange={(event) => updateDay(day.day, { isOpen: event.currentTarget.checked })}
                      type="checkbox"
                    />
                    {day.day}
                  </label>
                  {day.isOpen ? (
                    <>
                      <PropertyField id={`${day.day.toLowerCase()}-opens`} label="Opens">
                        <input
                          className={`${PROPERTY_INPUT_CLASS} min-h-10`}
                          id={`${day.day.toLowerCase()}-opens`}
                          onChange={(event) => updateDay(day.day, { openingTime: event.currentTarget.value })}
                          type="time"
                          value={day.openingTime}
                        />
                      </PropertyField>
                      <PropertyField
                        hint={closesNextDay ? 'Closes the following day' : 'Closes the same day'}
                        id={`${day.day.toLowerCase()}-closes`}
                        label="Closes"
                      >
                        <input
                          aria-describedby={dayError ? `${day.day.toLowerCase()}-closes-error` : undefined}
                          aria-invalid={Boolean(dayError)}
                          className={`${PROPERTY_INPUT_CLASS} min-h-10`}
                          id={`${day.day.toLowerCase()}-closes`}
                          onChange={(event) => updateDay(day.day, { closingTime: event.currentTarget.value })}
                          type="time"
                          value={day.closingTime}
                        />
                      </PropertyField>
                      {dayError && (
                        <p className="text-xs text-red-600 sm:col-span-3" role="alert">{dayError}</p>
                      )}
                    </>
                  ) : (
                    <p className="text-xs text-slate-500 sm:col-span-2">Closed</p>
                  )}
                </div>
              )
            })}
          </div>
          {errors['operatingHours.schedule'] && (
            <p className="border-t border-slate-100 px-4 py-3 text-xs text-red-600" role="alert">
              {errors['operatingHours.schedule']}
            </p>
          )}
        </section>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <div className="md:col-span-2">
          <PropertyField id="parking-rules" label="Parking rules and instructions">
            <textarea
              className={`${PROPERTY_INPUT_CLASS} min-h-24 resize-y`}
              id="parking-rules"
              onChange={(event) => update('parkingRules', event.currentTarget.value)}
              placeholder="For example, display your booking confirmation at the entrance."
              value={value.parkingRules}
            />
          </PropertyField>
        </div>

        <PropertyField
          error={errors['operatingHours.maximumVehicleHeight']}
          hint="Optional. Enter a value in metres."
          id="maximum-vehicle-height"
          label="Maximum vehicle height (metres)"
        >
          <input
            aria-describedby={errors['operatingHours.maximumVehicleHeight'] ? 'maximum-vehicle-height-error' : undefined}
            aria-invalid={Boolean(errors['operatingHours.maximumVehicleHeight'])}
            className={PROPERTY_INPUT_CLASS}
            id="maximum-vehicle-height"
            inputMode="decimal"
            min="0.1"
            onChange={(event) => update('maximumVehicleHeight', event.currentTarget.value)}
            placeholder="e.g. 2.1"
            step="0.1"
            type="number"
            value={value.maximumVehicleHeight}
          />
        </PropertyField>

        <PropertyField id="vehicle-restrictions" label="Vehicle restrictions">
          <input
            className={PROPERTY_INPUT_CLASS}
            id="vehicle-restrictions"
            onChange={(event) => update('vehicleRestrictions', event.currentTarget.value)}
            placeholder="Optional restrictions or notes"
            value={value.vehicleRestrictions}
          />
        </PropertyField>

        <PropertyField
          error={errors['operatingHours.arrivalGracePeriodMinutes']}
          id="arrival-grace-period"
          label="Arrival grace period (minutes)"
        >
          <input
            aria-describedby={errors['operatingHours.arrivalGracePeriodMinutes'] ? 'arrival-grace-period-error' : undefined}
            aria-invalid={Boolean(errors['operatingHours.arrivalGracePeriodMinutes'])}
            className={PROPERTY_INPUT_CLASS}
            id="arrival-grace-period"
            min="0"
            onChange={(event) => update('arrivalGracePeriodMinutes', event.currentTarget.value)}
            step="1"
            type="number"
            value={value.arrivalGracePeriodMinutes}
          />
        </PropertyField>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 p-3.5">
          <input
            checked={value.overnightParkingAllowed}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            onChange={(event) => update('overnightParkingAllowed', event.currentTarget.checked)}
            type="checkbox"
          />
          <span>
            <span className="block text-sm font-medium text-slate-800">Overnight parking allowed</span>
            <span className="mt-0.5 block text-xs text-slate-500">Drivers may leave their vehicles overnight.</span>
          </span>
        </label>
        <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 p-3.5">
          <input
            checked={value.advanceBookingAllowed}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            onChange={(event) => update('advanceBookingAllowed', event.currentTarget.checked)}
            type="checkbox"
          />
          <span>
            <span className="block text-sm font-medium text-slate-800">Advance booking allowed</span>
            <span className="mt-0.5 block text-xs text-slate-500">Spaces may be reserved ahead of arrival.</span>
          </span>
        </label>
      </div>

      {is247AccessSelected && !value.open24Hours && (
        <p className="flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
          <Clock3 aria-hidden="true" size={14} />
          The selected 24/7 Access amenity requires the Open 24/7 schedule above.
        </p>
      )}
    </div>
  )
}

export default OperatingHours
