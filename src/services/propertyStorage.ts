import type {
  OwnerPropertyRecord,
  PropertyFormData,
  PropertyStatus,
} from '../types/property.types'

export const PROPERTY_STORAGE_KEY = 'parkease_owner_properties_v1'

const propertyStatuses: readonly PropertyStatus[] = [
  'DRAFT',
  'PENDING_APPROVAL',
  'APPROVED',
  'REJECTED',
  'SUSPENDED',
  'INACTIVE',
]

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function hasStringFields(value: unknown, fields: string[]): boolean {
  return isObject(value) && fields.every((field) => typeof value[field] === 'string')
}

function isPropertyFormData(value: unknown): value is PropertyFormData {
  if (!isObject(value)) {
    return false
  }

  const basicFields = [
    'name',
    'description',
    'category',
    'structureType',
    'vehicleType',
    'contactName',
    'contactMobile',
    'contactEmail',
  ]
  const locationFields = [
    'addressLine1',
    'addressLine2',
    'area',
    'city',
    'district',
    'state',
    'pinCode',
    'country',
    'landmark',
    'latitude',
    'longitude',
    'googleMapsUrl',
    'entranceInstructions',
  ]
  const capacityFields = [
    'totalPhysicalSpaces',
    'allocatedSpaces',
    'hourlyPrice',
    'dailyPrice',
    'minimumBookingHours',
    'maximumBookingHours',
  ]

  if (
    !hasStringFields(value.basic, basicFields)
    || !hasStringFields(value.location, locationFields)
    || !hasStringFields(value.capacity, capacityFields)
    || !isObject(value.operatingHours)
    || !isObject(value.confirmations)
  ) {
    return false
  }

  const operatingHours = value.operatingHours
  const confirmations = value.confirmations

  return Array.isArray(value.amenities)
    && value.amenities.every((amenity) => typeof amenity === 'string')
    && Array.isArray(value.photos)
    && value.photos.every((photo) => (
      isObject(photo)
      && typeof photo.id === 'string'
      && typeof photo.name === 'string'
      && typeof photo.mimeType === 'string'
      && typeof photo.size === 'number'
      && Number.isFinite(photo.size)
      && typeof photo.fingerprint === 'string'
    ))
    && typeof operatingHours.open24Hours === 'boolean'
    && Array.isArray(operatingHours.schedule)
    && operatingHours.schedule.every((day) => (
      isObject(day)
      && typeof day.day === 'string'
      && typeof day.isOpen === 'boolean'
      && typeof day.openingTime === 'string'
      && typeof day.closingTime === 'string'
    ))
    && typeof operatingHours.parkingRules === 'string'
    && typeof operatingHours.maximumVehicleHeight === 'string'
    && typeof operatingHours.vehicleRestrictions === 'string'
    && typeof operatingHours.overnightParkingAllowed === 'boolean'
    && typeof operatingHours.advanceBookingAllowed === 'boolean'
    && typeof operatingHours.arrivalGracePeriodMinutes === 'string'
    && typeof confirmations.informationIsAccurate === 'boolean'
    && typeof confirmations.authorizedToOfferSpaces === 'boolean'
    && typeof confirmations.understandsApprovalRequirement === 'boolean'
}

function isOwnerPropertyRecord(value: unknown): value is OwnerPropertyRecord {
  return isObject(value)
    && typeof value.id === 'string'
    && typeof value.ownerId === 'string'
    && typeof value.status === 'string'
    && propertyStatuses.includes(value.status as PropertyStatus)
    && Number.isInteger(value.step)
    && Number(value.step) >= 0
    && Number(value.step) <= 5
    && typeof value.createdAt === 'string'
    && typeof value.updatedAt === 'string'
    && isPropertyFormData(value.data)
}

function getLocalStorage(): Storage {
  if (typeof window === 'undefined') {
    throw new Error('Property drafts can only be accessed in a browser.')
  }

  try {
    return window.localStorage
  } catch (error) {
    const reason = error instanceof Error ? ` ${error.message}` : ''
    throw new Error(`Browser local storage is unavailable.${reason}`, { cause: error })
  }
}

function readProperties(): OwnerPropertyRecord[] {
  const storage = getLocalStorage()
  let serialized: string | null

  try {
    serialized = storage.getItem(PROPERTY_STORAGE_KEY)
  } catch (error) {
    const reason = error instanceof Error ? ` ${error.message}` : ''
    throw new Error(`Unable to read saved properties.${reason}`, { cause: error })
  }

  if (serialized === null) {
    return []
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(serialized)
  } catch {
    throw new Error('Saved property data is malformed. Your original browser data was left unchanged.')
  }

  if (!Array.isArray(parsed) || !parsed.every(isOwnerPropertyRecord)) {
    throw new Error('Saved property data has an unsupported format. Your original browser data was left unchanged.')
  }

  return parsed
}

function writeProperties(properties: OwnerPropertyRecord[]): void {
  const storage = getLocalStorage()

  try {
    storage.setItem(PROPERTY_STORAGE_KEY, JSON.stringify(properties))
  } catch (error) {
    if (error instanceof DOMException && error.name === 'QuotaExceededError') {
      throw new Error(
        'Browser storage is full. Remove unused local data before saving this property.',
        { cause: error },
      )
    }

    const reason = error instanceof Error ? ` ${error.message}` : ''
    throw new Error(`Unable to save property data in this browser.${reason}`, { cause: error })
  }
}

export function getOwnerProperties(ownerId: string): OwnerPropertyRecord[] {
  return readProperties().filter((property) => property.ownerId === ownerId)
}

export function getPropertyById(propertyId: string): OwnerPropertyRecord | undefined {
  return readProperties().find((property) => property.id === propertyId)
}

export function getLatestOwnerDraft(ownerId: string): OwnerPropertyRecord | undefined {
  return getOwnerProperties(ownerId)
    .filter((property) => property.status === 'DRAFT')
    .sort((first, second) => Date.parse(second.updatedAt) - Date.parse(first.updatedAt))[0]
}

export function createProperty(property: OwnerPropertyRecord): OwnerPropertyRecord {
  const properties = readProperties()

  if (properties.some((existing) => existing.id === property.id)) {
    throw new Error('A property with this ID already exists.')
  }

  writeProperties([...properties, property])
  return property
}

export function updateProperty(
  propertyId: string,
  updates: Partial<OwnerPropertyRecord>,
): OwnerPropertyRecord {
  const properties = readProperties()
  const index = properties.findIndex((property) => property.id === propertyId)

  if (index < 0) {
    throw new Error('This property could not be found in local storage.')
  }

  const current = properties[index]
  if (!current) {
    throw new Error('This property could not be read from local storage.')
  }

  const updated: OwnerPropertyRecord = {
    ...current,
    ...updates,
    id: current.id,
    updatedAt: new Date().toISOString(),
  }
  properties[index] = updated
  writeProperties(properties)

  return updated
}

export function savePropertyDraft(property: OwnerPropertyRecord): OwnerPropertyRecord {
  if (property.status !== 'DRAFT') {
    throw new Error('Only draft properties can be saved as drafts.')
  }

  const existing = getPropertyById(property.id)
  if (!existing) {
    return createProperty(property)
  }
  if (existing.ownerId !== property.ownerId) {
    throw new Error('This draft belongs to a different owner.')
  }
  if (existing.status !== 'DRAFT') {
    throw new Error('This property has already been submitted and cannot be saved as a draft.')
  }

  return updateProperty(property.id, {
    data: property.data,
    step: property.step,
    ownerId: property.ownerId,
    status: 'DRAFT',
  })
}

export function submitPropertyForApproval(
  property: OwnerPropertyRecord,
): OwnerPropertyRecord {
  if (property.status !== 'PENDING_APPROVAL') {
    throw new Error('Submitted properties must have pending approval status.')
  }

  const existing = getPropertyById(property.id)
  if (!existing) {
    return createProperty(property)
  }
  if (existing.status !== 'DRAFT') {
    throw new Error('This property has already been submitted or is no longer editable.')
  }
  if (existing.ownerId !== property.ownerId) {
    throw new Error('This draft belongs to a different owner.')
  }

  return updateProperty(property.id, {
    data: property.data,
    step: property.step,
    status: 'PENDING_APPROVAL',
  })
}
