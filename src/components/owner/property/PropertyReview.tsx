import { useMemo } from 'react'
import type { ReactNode } from 'react'
import { ArrowUpRight, BadgeCheck, MapPin, Pencil, ShieldCheck } from 'lucide-react'
import type { PropertyFormData, PropertySubmissionConfirmations } from '../../../types/property.types'
import { useImagePreviews } from '../../../hooks/useImagePreviews'
import { formatCurrency } from '../../../utils/formatCurrency'
import type { PropertyValidationErrors } from '../../../utils/propertyValidation'

interface PropertyReviewProps {
  value: PropertyFormData
  errors: PropertyValidationErrors
  onEdit: (step: number) => void
  onConfirmationsChange: (confirmations: PropertySubmissionConfirmations) => void
}

function EditSectionButton({ step, onEdit }: { step: number; onEdit: (step: number) => void }) {
  return (
    <button
      className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-blue-600 transition hover:bg-blue-50"
      onClick={() => onEdit(step)}
      type="button"
    >
      <Pencil aria-hidden="true" size={13} />
      Edit
    </button>
  )
}

function ReviewCard({
  title,
  step,
  onEdit,
  children,
}: {
  title: string
  step: number
  onEdit: (step: number) => void
  children: ReactNode
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        <EditSectionButton onEdit={onEdit} step={step} />
      </div>
      {children}
    </section>
  )
}

function PropertyReview({ value, errors, onEdit, onConfirmationsChange }: PropertyReviewProps) {
  const { urls, isLoading: isLoadingPhotos, error: photoLoadError } = useImagePreviews(value.photos)
  const fullAddress = useMemo(() => [
    value.location.addressLine1,
    value.location.addressLine2,
    value.location.area,
    value.location.city,
    value.location.district,
    value.location.state,
    value.location.pinCode,
    value.location.country,
  ].filter(Boolean).join(', '), [value.location])
  const offlineSpaces = Math.max(
    0,
    Number(value.capacity.totalPhysicalSpaces) - Number(value.capacity.allocatedSpaces),
  )
  const confirmations = [
    {
      key: 'informationIsAccurate' as const,
      label: 'I confirm that the information provided is accurate.',
    },
    {
      key: 'authorizedToOfferSpaces' as const,
      label: 'I confirm that I am authorised to offer these parking spaces for reservations.',
    },
    {
      key: 'understandsApprovalRequirement' as const,
      label: 'I understand that this property requires owner verification and property approval before it becomes publicly available.',
    },
  ]

  function updateConfirmation(key: keyof PropertySubmissionConfirmations, checked: boolean) {
    onConfirmationsChange({ ...value.confirmations, [key]: checked })
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Review &amp; Submit</h2>
        <p className="mt-1 text-sm text-slate-500">
          Review your property details. You can edit any section before submitting.
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4">
        <ShieldCheck aria-hidden="true" className="mt-0.5 shrink-0 text-blue-700" size={18} />
        <div>
          <p className="text-sm font-semibold text-blue-900">Local demo submission</p>
          <p className="mt-1 text-xs leading-5 text-blue-800">
            This property will be saved on this device with pending approval status. These prototype declarations do not complete legal verification or notify a real admin.
          </p>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <ReviewCard onEdit={onEdit} step={0} title="Basic information">
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div className="sm:col-span-2">
              <dt className="text-xs text-slate-500">Property name</dt>
              <dd className="mt-1 font-semibold text-slate-900">{value.basic.name || 'Not provided'}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Category</dt>
              <dd className="mt-1 text-slate-800">{value.basic.category || 'Not selected'}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Parking structure</dt>
              <dd className="mt-1 text-slate-800">{value.basic.structureType || 'Not selected'}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Vehicle type</dt>
              <dd className="mt-1 text-slate-800">{value.basic.vehicleType}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Contact</dt>
              <dd className="mt-1 break-words text-slate-800">
                {[value.basic.contactName, value.basic.contactMobile, value.basic.contactEmail]
                  .filter(Boolean)
                  .join(' · ') || 'Not provided'}
              </dd>
            </div>
            {value.basic.description && (
              <div className="sm:col-span-2">
                <dt className="text-xs text-slate-500">Description</dt>
                <dd className="mt-1 whitespace-pre-wrap text-slate-700">{value.basic.description}</dd>
              </div>
            )}
          </dl>
        </ReviewCard>

        <ReviewCard onEdit={onEdit} step={1} title="Location">
          <div className="flex gap-2 text-sm text-slate-700">
            <MapPin aria-hidden="true" className="mt-0.5 shrink-0 text-blue-600" size={16} />
            <p>{fullAddress || 'Address not provided'}</p>
          </div>
          {value.location.landmark && (
            <p className="mt-3 text-xs text-slate-600">Nearby: {value.location.landmark}</p>
          )}
          {value.location.latitude && value.location.longitude && (
            <p className="mt-3 text-xs text-slate-600">
              Coordinates: {value.location.latitude}, {value.location.longitude}
            </p>
          )}
          {value.location.entranceInstructions && (
            <p className="mt-3 whitespace-pre-wrap text-xs leading-5 text-slate-600">
              Entrance: {value.location.entranceInstructions}
            </p>
          )}
          {value.location.googleMapsUrl && (
            <a
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
              href={value.location.googleMapsUrl}
              rel="noreferrer"
              target="_blank"
            >
              Open Maps reference
              <ArrowUpRight aria-hidden="true" size={13} />
            </a>
          )}
        </ReviewCard>

        <ReviewCard onEdit={onEdit} step={2} title="Capacity & pricing">
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-xs text-slate-500">Total spaces</dt>
              <dd className="mt-1 font-semibold text-slate-900">{value.capacity.totalPhysicalSpaces}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Allocated to ParkEase</dt>
              <dd className="mt-1 font-semibold text-slate-900">{value.capacity.allocatedSpaces}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Offline spaces</dt>
              <dd className="mt-1 font-semibold text-slate-900">{offlineSpaces}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Hourly price</dt>
              <dd className="mt-1 font-semibold text-slate-900">
                {value.capacity.hourlyPrice ? formatCurrency(Number(value.capacity.hourlyPrice)) : 'Not set'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Daily price</dt>
              <dd className="mt-1 font-semibold text-slate-900">
                {value.capacity.dailyPrice ? formatCurrency(Number(value.capacity.dailyPrice)) : 'Not set'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Booking duration</dt>
              <dd className="mt-1 text-slate-800">
                {value.capacity.minimumBookingHours}–{value.capacity.maximumBookingHours} hours
              </dd>
            </div>
          </dl>
        </ReviewCard>

        <ReviewCard onEdit={onEdit} step={3} title="Amenities & photos">
          <div className="flex flex-wrap gap-2">
            {value.amenities.length > 0
              ? value.amenities.map((amenity) => (
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-700" key={amenity}>
                  {amenity}
                </span>
              ))
              : <span className="text-xs text-slate-500">No amenities selected</span>}
          </div>
          {photoLoadError && (
            <p className="mt-3 text-xs text-amber-700" role="alert">{photoLoadError}</p>
          )}
          {errors.photos && (
            <p className="mt-3 text-xs text-red-600" role="alert">{errors.photos}</p>
          )}
          {isLoadingPhotos && (
            <p className="mt-3 text-xs text-slate-500" role="status">Loading photo previews…</p>
          )}
          {value.photos.length > 0 && (
            <div className="mt-4 grid grid-cols-3 gap-2">
              {value.photos.map((photo, index) => (
                <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-slate-100" key={photo.id}>
                  {urls[photo.id] && (
                    <img
                      alt={`${index === 0 ? 'Cover: ' : ''}${photo.name}`}
                      className="h-full w-full object-cover"
                      src={urls[photo.id]}
                    />
                  )}
                  {index === 0 && (
                    <span className="absolute bottom-1 left-1 rounded bg-slate-950/75 px-1.5 py-0.5 text-[9px] font-semibold text-white">
                      Cover
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </ReviewCard>

        <div className="xl:col-span-2">
          <ReviewCard onEdit={onEdit} step={4} title="Operating hours & rules">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-slate-500">Schedule</p>
                {value.operatingHours.open24Hours ? (
                  <p className="mt-1 text-sm font-medium text-slate-800">Open 24/7</p>
                ) : (
                  <ul className="mt-1 space-y-1">
                    {value.operatingHours.schedule.map((day) => (
                      <li className="text-xs text-slate-700" key={day.day}>
                        <span className="inline-block w-24 font-medium">{day.day}</span>
                        {day.isOpen
                          ? `${day.openingTime}–${day.closingTime}${day.closingTime <= day.openingTime ? ' (next day)' : ''}`
                          : 'Closed'}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="space-y-2 text-xs text-slate-700">
                <p>Overnight parking: {value.operatingHours.overnightParkingAllowed ? 'Allowed' : 'Not allowed'}</p>
                <p>Advance booking: {value.operatingHours.advanceBookingAllowed ? 'Allowed' : 'Not allowed'}</p>
                <p>Arrival grace period: {value.operatingHours.arrivalGracePeriodMinutes} minutes</p>
                {value.operatingHours.maximumVehicleHeight && (
                  <p>Maximum vehicle height: {value.operatingHours.maximumVehicleHeight} m</p>
                )}
                {value.operatingHours.vehicleRestrictions && (
                  <p>Restrictions: {value.operatingHours.vehicleRestrictions}</p>
                )}
                {value.operatingHours.parkingRules && (
                  <p className="whitespace-pre-wrap">Rules: {value.operatingHours.parkingRules}</p>
                )}
              </div>
            </div>
          </ReviewCard>
        </div>
      </div>

      <section className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <BadgeCheck aria-hidden="true" className="mt-0.5 shrink-0 text-amber-700" size={18} />
          <div>
            <h3 className="text-sm font-semibold text-amber-900">Prototype declarations</h3>
            <p className="mt-1 text-xs leading-5 text-amber-800">
              These checkboxes record your demo acknowledgement only. They are not identity checks, legal verification, or proof of ownership.
            </p>
          </div>
        </div>
        <div className="mt-4 space-y-3">
          {confirmations.map(({ key, label }) => {
            const errorKey = `confirmations.${key}`

            return (
              <div key={key}>
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    aria-describedby={errors[errorKey] ? `${errorKey}-error` : undefined}
                    aria-invalid={Boolean(errors[errorKey])}
                    checked={value.confirmations[key]}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    onChange={(event) => updateConfirmation(key, event.currentTarget.checked)}
                    type="checkbox"
                  />
                  <span className="text-sm leading-5 text-slate-700">{label}</span>
                </label>
                {errors[errorKey] && (
                  <p className="mt-1.5 pl-7 text-xs text-red-600" id={`${errorKey}-error`} role="alert">
                    {errors[errorKey]}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}

export default PropertyReview
