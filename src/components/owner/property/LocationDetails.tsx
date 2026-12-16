import { ExternalLink, LocateFixed, MapPin } from 'lucide-react'
import { useState } from 'react'
import type { PropertyLocationDetails } from '../../../types/property.types'
import { areCoordinatesValid, type PropertyValidationErrors } from '../../../utils/propertyValidation'
import PropertyField, { PROPERTY_INPUT_CLASS } from './PropertyField'

interface LocationDetailsProps {
  value: PropertyLocationDetails
  errors: PropertyValidationErrors
  onChange: (value: PropertyLocationDetails) => void
}

function LocationDetails({ value, errors, onChange }: LocationDetailsProps) {
  const [isLocating, setIsLocating] = useState(false)
  const [locationMessage, setLocationMessage] = useState<string | null>(null)

  function update<K extends keyof PropertyLocationDetails>(
    key: K,
    nextValue: PropertyLocationDetails[K],
  ) {
    onChange({ ...value, [key]: nextValue })
  }

  function useCurrentLocation() {
    setLocationMessage(null)
    if (!('geolocation' in navigator)) {
      setLocationMessage('Location services are unavailable in this browser. Enter coordinates manually.')
      return
    }

    setIsLocating(true)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        update('latitude', position.coords.latitude.toFixed(6))
        update('longitude', position.coords.longitude.toFixed(6))
        setIsLocating(false)
        setLocationMessage('Coordinates updated from your current location.')
      },
      (error) => {
        const message = error.code === error.PERMISSION_DENIED
          ? 'Location permission was denied. You can still enter coordinates manually.'
          : error.code === error.TIMEOUT
            ? 'The location request timed out. Please try again or enter coordinates manually.'
            : 'Unable to determine your location. Please enter coordinates manually.'
        setLocationMessage(message)
        setIsLocating(false)
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 12000 },
    )
  }

  const hasValidCoordinates = areCoordinatesValid(value.latitude, value.longitude)
  const mapUrl = hasValidCoordinates
    ? `https://www.google.com/maps?q=${encodeURIComponent(`${value.latitude},${value.longitude}`)}`
    : null

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Location Details</h2>
        <p className="mt-1 text-sm text-slate-500">
          Add an accurate address and practical arrival instructions for drivers.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="md:col-span-2">
          <PropertyField error={errors['location.addressLine1']} id="address-line-1" label="Address Line 1" required>
            <input
              aria-describedby={errors['location.addressLine1'] ? 'address-line-1-error' : undefined}
              aria-invalid={Boolean(errors['location.addressLine1'])}
              autoComplete="address-line1"
              className={PROPERTY_INPUT_CLASS}
              id="address-line-1"
              onChange={(event) => update('addressLine1', event.currentTarget.value)}
              placeholder="Building number and street"
              value={value.addressLine1}
            />
          </PropertyField>
        </div>

        <PropertyField id="address-line-2" label="Address Line 2">
          <input
            autoComplete="address-line2"
            className={PROPERTY_INPUT_CLASS}
            id="address-line-2"
            onChange={(event) => update('addressLine2', event.currentTarget.value)}
            placeholder="Suite, floor, or additional details"
            value={value.addressLine2}
          />
        </PropertyField>

        <PropertyField error={errors['location.area']} id="property-area" label="Area / Locality" required>
          <input
            aria-describedby={errors['location.area'] ? 'property-area-error' : undefined}
            aria-invalid={Boolean(errors['location.area'])}
            autoComplete="address-level3"
            className={PROPERTY_INPUT_CLASS}
            id="property-area"
            onChange={(event) => update('area', event.currentTarget.value)}
            placeholder="e.g. Madhapur"
            value={value.area}
          />
        </PropertyField>

        <PropertyField error={errors['location.city']} id="property-city" label="City" required>
          <input
            aria-describedby={errors['location.city'] ? 'property-city-error' : undefined}
            aria-invalid={Boolean(errors['location.city'])}
            autoComplete="address-level2"
            className={PROPERTY_INPUT_CLASS}
            id="property-city"
            onChange={(event) => update('city', event.currentTarget.value)}
            value={value.city}
          />
        </PropertyField>

        <PropertyField error={errors['location.district']} id="property-district" label="District" required>
          <input
            aria-describedby={errors['location.district'] ? 'property-district-error' : undefined}
            aria-invalid={Boolean(errors['location.district'])}
            className={PROPERTY_INPUT_CLASS}
            id="property-district"
            onChange={(event) => update('district', event.currentTarget.value)}
            placeholder="e.g. Rangareddy"
            value={value.district}
          />
        </PropertyField>

        <PropertyField error={errors['location.state']} id="property-state" label="State" required>
          <input
            aria-describedby={errors['location.state'] ? 'property-state-error' : undefined}
            aria-invalid={Boolean(errors['location.state'])}
            autoComplete="address-level1"
            className={PROPERTY_INPUT_CLASS}
            id="property-state"
            onChange={(event) => update('state', event.currentTarget.value)}
            value={value.state}
          />
        </PropertyField>

        <PropertyField error={errors['location.pinCode']} id="property-pin-code" label="PIN Code" required>
          <input
            aria-describedby={errors['location.pinCode'] ? 'property-pin-code-error' : undefined}
            aria-invalid={Boolean(errors['location.pinCode'])}
            autoComplete="postal-code"
            className={PROPERTY_INPUT_CLASS}
            id="property-pin-code"
            inputMode="numeric"
            maxLength={6}
            onChange={(event) => update('pinCode', event.currentTarget.value.replace(/\D/g, ''))}
            placeholder="6-digit PIN Code"
            value={value.pinCode}
          />
        </PropertyField>

        <PropertyField id="property-country" label="Country">
          <input className={PROPERTY_INPUT_CLASS} disabled id="property-country" value={value.country} />
        </PropertyField>

        <PropertyField id="property-landmark" label="Nearby landmark">
          <input
            className={PROPERTY_INPUT_CLASS}
            id="property-landmark"
            onChange={(event) => update('landmark', event.currentTarget.value)}
            placeholder="A nearby building or landmark"
            value={value.landmark}
          />
        </PropertyField>

        <div className="md:col-span-2">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-800">Map coordinates</h3>
              <p className="mt-1 text-xs text-slate-500">
                Coordinates are optional; add both for a direct map link.
              </p>
            </div>
            <button
              className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-wait disabled:opacity-60"
              disabled={isLocating}
              onClick={useCurrentLocation}
              type="button"
            >
              <LocateFixed aria-hidden="true" size={15} />
              {isLocating ? 'Finding location…' : 'Use current location'}
            </button>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <PropertyField id="property-latitude" label="Latitude">
              <input
                aria-describedby={errors['location.coordinates'] ? 'location-coordinates-error' : undefined}
                aria-invalid={Boolean(errors['location.coordinates'])}
                className={PROPERTY_INPUT_CLASS}
                id="property-latitude"
                inputMode="decimal"
                onChange={(event) => update('latitude', event.currentTarget.value)}
                placeholder="e.g. 17.4483"
                type="number"
                value={value.latitude}
              />
            </PropertyField>
            <PropertyField id="property-longitude" label="Longitude">
              <input
                aria-describedby={errors['location.coordinates'] ? 'location-coordinates-error' : undefined}
                aria-invalid={Boolean(errors['location.coordinates'])}
                className={PROPERTY_INPUT_CLASS}
                id="property-longitude"
                inputMode="decimal"
                onChange={(event) => update('longitude', event.currentTarget.value)}
                placeholder="e.g. 78.3915"
                type="number"
                value={value.longitude}
              />
            </PropertyField>
          </div>
          {errors['location.coordinates'] && (
            <p className="mt-1.5 text-xs text-red-600" id="location-coordinates-error" role="alert">
              {errors['location.coordinates']}
            </p>
          )}
          {locationMessage && (
            <p className="mt-2 text-xs text-slate-600" role="status">{locationMessage}</p>
          )}
          {mapUrl && (
            <a
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
              href={mapUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              <MapPin aria-hidden="true" size={14} />
              Open in Google Maps
              <ExternalLink aria-hidden="true" size={13} />
            </a>
          )}
        </div>

        <div className="md:col-span-2">
          <PropertyField
            error={errors['location.googleMapsUrl']}
            hint="Optional reference link; ParkEase does not use a Maps API."
            id="property-maps-url"
            label="Google Maps reference URL"
          >
            <input
              aria-describedby={errors['location.googleMapsUrl'] ? 'property-maps-url-error' : undefined}
              aria-invalid={Boolean(errors['location.googleMapsUrl'])}
              className={PROPERTY_INPUT_CLASS}
              id="property-maps-url"
              onChange={(event) => update('googleMapsUrl', event.currentTarget.value)}
              placeholder="https://maps.google.com/..."
              type="url"
              value={value.googleMapsUrl}
            />
          </PropertyField>
        </div>

        <div className="md:col-span-2">
          <PropertyField
            error={errors['location.entranceInstructions']}
            hint="Mention the entrance gate, access lane, or any arrival detail that helps drivers."
            id="property-entrance-instructions"
            label="Entrance instructions"
            required
          >
            <textarea
              aria-describedby={errors['location.entranceInstructions'] ? 'property-entrance-instructions-error' : undefined}
              aria-invalid={Boolean(errors['location.entranceInstructions'])}
              className={`${PROPERTY_INPUT_CLASS} min-h-24 resize-y`}
              id="property-entrance-instructions"
              onChange={(event) => update('entranceInstructions', event.currentTarget.value)}
              placeholder="Describe how drivers should find and enter the parking area."
              value={value.entranceInstructions}
            />
          </PropertyField>
        </div>
      </div>
    </div>
  )
}

export default LocationDetails
