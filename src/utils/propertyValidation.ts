import type { PropertyFormData } from '../types/property.types'

export const PROPERTY_STEP_LABELS = [
  'Basic Information',
  'Location',
  'Capacity & Pricing',
  'Amenities & Photos',
  'Operating Hours',
  'Review & Submit',
] as const

const indianMobilePattern = /^(?:\+91|91|0)?[6-9]\d{9}$/
const moneyStringPattern = /^\d+(?:\.\d{1,2})?$/
const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/

export type PropertyValidationErrors = Record<string, string>

function isPositiveInteger(value: string): boolean {
  return /^\d+$/.test(value.trim()) && Number(value) > 0
}

function isValidMoney(value: string, optional = false): boolean {
  const normalized = value.trim()
  return (optional && normalized === '')
    || (moneyStringPattern.test(normalized) && Number(normalized) > 0)
}

export function areCoordinatesValid(latitude: string, longitude: string): boolean {
  if (!latitude.trim() || !longitude.trim()) {
    return false
  }

  const latitudeValue = Number(latitude)
  const longitudeValue = Number(longitude)

  return Number.isFinite(latitudeValue)
    && Number.isFinite(longitudeValue)
    && latitudeValue >= -90
    && latitudeValue <= 90
    && longitudeValue >= -180
    && longitudeValue <= 180
}

function isGoogleMapsUrl(value: string): boolean {
  if (!value.trim()) {
    return true
  }

  try {
    const url = new URL(value)
    const hostname = url.hostname.toLowerCase()

    return url.protocol.startsWith('http')
      && (
        hostname === 'maps.app.goo.gl'
        || hostname === 'goo.gl'
        || hostname === 'maps.google.com'
        || hostname === 'google.com'
        || hostname.endsWith('.google.com')
      )
  } catch {
    return false
  }
}

function validateBasicInformation(form: PropertyFormData): PropertyValidationErrors {
  const { basic } = form
  const errors: PropertyValidationErrors = {}
  const name = basic.name.trim()
  const email = basic.contactEmail.trim()
  const mobile = basic.contactMobile.replace(/[\s()-]/g, '')

  if (!name) {
    errors['basic.name'] = 'Enter a property name.'
  } else if (name.length < 3) {
    errors['basic.name'] = 'Property name must be at least 3 characters.'
  }
  if (!basic.category) {
    errors['basic.category'] = 'Select a property category.'
  }
  if (!basic.structureType) {
    errors['basic.structureType'] = 'Select a parking structure type.'
  }
  if (basic.description.length > 1000) {
    errors['basic.description'] = 'Description must be 1,000 characters or fewer.'
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors['basic.contactEmail'] = 'Enter a valid email address.'
  }
  if (mobile && !indianMobilePattern.test(mobile)) {
    errors['basic.contactMobile'] = 'Enter a valid 10-digit Indian mobile number.'
  }

  return errors
}

function validateLocation(form: PropertyFormData): PropertyValidationErrors {
  const { location } = form
  const errors: PropertyValidationErrors = {}
  const hasLatitude = Boolean(location.latitude.trim())
  const hasLongitude = Boolean(location.longitude.trim())

  if (location.pinCode && !/^\d{6}$/.test(location.pinCode.trim())) {
    errors['location.pinCode'] = 'PIN Code must contain exactly 6 digits.'
  }
  if (hasLatitude !== hasLongitude) {
    errors['location.coordinates'] = 'Enter both latitude and longitude.'
  } else if (hasLatitude && !areCoordinatesValid(location.latitude, location.longitude)) {
    errors['location.coordinates'] = 'Enter coordinates within the valid latitude and longitude ranges.'
  }
  if (!isGoogleMapsUrl(location.googleMapsUrl)) {
    errors['location.googleMapsUrl'] = 'Enter a valid Google Maps URL.'
  }

  if (!location.addressLine1.trim()) {
    errors['location.addressLine1'] = 'Address Line 1 is required.'
  }
  if (!location.area.trim()) {
    errors['location.area'] = 'Enter the area or locality.'
  }
  if (!location.city.trim()) {
    errors['location.city'] = 'Enter the city.'
  }
  if (!location.district.trim()) {
    errors['location.district'] = 'Enter the district.'
  }
  if (!location.state.trim()) {
    errors['location.state'] = 'Enter the state.'
  }
  if (!location.pinCode.trim()) {
    errors['location.pinCode'] = 'Enter a 6-digit PIN Code.'
  }
  if (!location.entranceInstructions.trim()) {
    errors['location.entranceInstructions'] = 'Entrance instructions are required.'
  }

  return errors
}

function validateCapacity(form: PropertyFormData): PropertyValidationErrors {
  const { capacity } = form
  const errors: PropertyValidationErrors = {}
  const total = Number(capacity.totalPhysicalSpaces)
  const allocated = Number(capacity.allocatedSpaces)
  const minimumHours = Number(capacity.minimumBookingHours)
  const maximumHours = Number(capacity.maximumBookingHours)

  if (!isPositiveInteger(capacity.totalPhysicalSpaces)) {
    errors['capacity.totalPhysicalSpaces'] = 'Enter a positive whole number of physical spaces.'
  }
  if (!isPositiveInteger(capacity.allocatedSpaces)) {
    errors['capacity.allocatedSpaces'] = 'Allocate at least one space to ParkEase.'
  }
  if (
    isPositiveInteger(capacity.totalPhysicalSpaces)
    && isPositiveInteger(capacity.allocatedSpaces)
    && allocated > total
  ) {
    errors['capacity.allocatedSpaces'] = 'Allocated spaces cannot exceed total physical spaces.'
  }
  if (!isValidMoney(capacity.hourlyPrice)) {
    errors['capacity.hourlyPrice'] = 'Enter a valid hourly price greater than zero.'
  }
  if (!isValidMoney(capacity.dailyPrice, true)) {
    errors['capacity.dailyPrice'] = 'Daily price must be greater than zero when provided.'
  }
  if (!isPositiveInteger(capacity.minimumBookingHours)) {
    errors['capacity.minimumBookingHours'] = 'Enter a positive whole number of hours.'
  }
  if (!isPositiveInteger(capacity.maximumBookingHours)) {
    errors['capacity.maximumBookingHours'] = 'Enter a positive whole number of hours.'
  } else if (
    isPositiveInteger(capacity.minimumBookingHours)
    && maximumHours < minimumHours
  ) {
    errors['capacity.maximumBookingHours'] = 'Maximum duration cannot be less than minimum duration.'
  }

  if (Number.isFinite(total) && Number.isFinite(allocated) && allocated > total) {
    errors['capacity.offlineSpaces'] = 'Offline spaces cannot be negative.'
  }

  return errors
}

function validateOperatingHours(form: PropertyFormData): PropertyValidationErrors {
  const { operatingHours } = form
  const errors: PropertyValidationErrors = {}

  if (!operatingHours.open24Hours) {
    const openDays = operatingHours.schedule.filter((day) => day.isOpen)

    if (openDays.length === 0) {
      errors['operatingHours.schedule'] = 'Open at least one day each week.'
    }

    for (const day of openDays) {
      if (!timePattern.test(day.openingTime) || !timePattern.test(day.closingTime)) {
        errors[`operatingHours.${day.day}`] = 'Enter valid opening and closing times.'
      } else if (day.openingTime === day.closingTime) {
        errors[`operatingHours.${day.day}`] = 'Opening and closing times cannot be the same.'
      }
    }
  }

  if (
    operatingHours.maximumVehicleHeight.trim()
    && (
      !moneyStringPattern.test(operatingHours.maximumVehicleHeight)
      || Number(operatingHours.maximumVehicleHeight) <= 0
    )
  ) {
    errors['operatingHours.maximumVehicleHeight'] = 'Enter a positive vehicle height in metres.'
  }

  if (
    !/^\d+$/.test(operatingHours.arrivalGracePeriodMinutes)
    || Number(operatingHours.arrivalGracePeriodMinutes) < 0
  ) {
    errors['operatingHours.arrivalGracePeriodMinutes'] = 'Enter a non-negative whole number of minutes.'
  }

  if (
    form.amenities.includes('24/7 Access')
    && !operatingHours.open24Hours
  ) {
    errors['operatingHours.open24Hours'] = '24/7 Access requires Open 24/7 operating hours.'
  }

  return errors
}

function validateSubmissionRequirements(form: PropertyFormData): PropertyValidationErrors {
  const errors: PropertyValidationErrors = {}

  if (form.photos.length === 0) {
    errors.photos = 'Add at least one valid property photo before submitting.'
  }
  if (!form.confirmations.informationIsAccurate) {
    errors['confirmations.informationIsAccurate'] = 'Confirm that the property information is accurate.'
  }
  if (!form.confirmations.authorizedToOfferSpaces) {
    errors['confirmations.authorizedToOfferSpaces'] = 'Confirm that you are authorised to offer these spaces.'
  }
  if (!form.confirmations.understandsApprovalRequirement) {
    errors['confirmations.understandsApprovalRequirement'] = 'Confirm that this property requires approval.'
  }

  return errors
}

export function validatePropertyStep(
  form: PropertyFormData,
  step: number,
  forSubmission = false,
): PropertyValidationErrors {
  switch (step) {
    case 0:
      return validateBasicInformation(form)
    case 1:
      return validateLocation(form)
    case 2:
      return validateCapacity(form)
    case 3:
      return forSubmission && form.photos.length === 0
        ? { photos: 'Add at least one valid property photo before submitting.' }
        : {}
    case 4:
      return validateOperatingHours(form)
    case 5:
      return forSubmission ? validateSubmissionRequirements(form) : {}
    default:
      return {}
  }
}

export function validatePropertySubmission(form: PropertyFormData): PropertyValidationErrors {
  const errors = Array.from(
    { length: PROPERTY_STEP_LABELS.length },
    (_, step) => validatePropertyStep(form, step, true),
  )

  return Object.assign({}, ...errors)
}

export function getStepForValidationError(errorKey: string): number {
  if (errorKey.startsWith('basic.')) return 0
  if (errorKey.startsWith('location.')) return 1
  if (errorKey.startsWith('capacity.')) return 2
  if (errorKey.startsWith('photos')) return 3
  if (errorKey.startsWith('operatingHours.')) return 4
  if (errorKey.startsWith('confirmations.')) return 5
  return 0
}
