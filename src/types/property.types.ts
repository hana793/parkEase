export interface ParkingProperty {
  id: string
  name: string
  location: string
  totalSpaces: number
  availableSpaces: number
  occupiedSpaces: number
  reservedSpaces: number
  hourlyRate: number
}

export type PropertyStatus =
  | 'DRAFT'
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'REJECTED'
  | 'SUSPENDED'
  | 'INACTIVE'

export type PropertyCategory =
  | 'Commercial Building'
  | 'Shopping Mall'
  | 'Hotel'
  | 'Hospital'
  | 'Office Building'
  | 'Residential Property'
  | 'Private Parking Lot'
  | 'Independent Land'
  | 'Other'

export type ParkingStructureType =
  | 'Open Parking'
  | 'Covered Parking'
  | 'Basement Parking'
  | 'Multi-Level Parking'
  | 'Mixed Parking'

export type SupportedVehicleType = 'Car'

export type PropertyAmenity =
  | 'CCTV Surveillance'
  | 'Security Guard'
  | 'Covered Parking'
  | 'EV Charging'
  | 'Wheelchair Accessible'
  | '24/7 Access'
  | 'Valet Parking'
  | 'Restroom'
  | 'Lighting'
  | 'Fire Safety'
  | 'Car Wash'

export type WeekDay =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'
  | 'Sunday'

export interface PropertyPhotoReference {
  id: string
  name: string
  mimeType: string
  size: number
  fingerprint: string
}

export interface PropertyBasicInformation {
  name: string
  description: string
  category: PropertyCategory | ''
  structureType: ParkingStructureType | ''
  vehicleType: SupportedVehicleType
  contactName: string
  contactMobile: string
  contactEmail: string
}

export interface PropertyLocationDetails {
  addressLine1: string
  addressLine2: string
  area: string
  city: string
  district: string
  state: string
  pinCode: string
  country: 'India'
  landmark: string
  latitude: string
  longitude: string
  googleMapsUrl: string
  entranceInstructions: string
}

export interface PropertyCapacityPricing {
  totalPhysicalSpaces: string
  allocatedSpaces: string
  hourlyPrice: string
  dailyPrice: string
  minimumBookingHours: string
  maximumBookingHours: string
}

export interface PropertyOperatingDay {
  day: WeekDay
  isOpen: boolean
  openingTime: string
  closingTime: string
}

export interface PropertyOperatingHours {
  open24Hours: boolean
  schedule: PropertyOperatingDay[]
  parkingRules: string
  maximumVehicleHeight: string
  vehicleRestrictions: string
  overnightParkingAllowed: boolean
  advanceBookingAllowed: boolean
  arrivalGracePeriodMinutes: string
}

export interface PropertySubmissionConfirmations {
  informationIsAccurate: boolean
  authorizedToOfferSpaces: boolean
  understandsApprovalRequirement: boolean
}

export interface PropertyFormData {
  basic: PropertyBasicInformation
  location: PropertyLocationDetails
  capacity: PropertyCapacityPricing
  amenities: PropertyAmenity[]
  photos: PropertyPhotoReference[]
  operatingHours: PropertyOperatingHours
  confirmations: PropertySubmissionConfirmations
}

export interface OwnerPropertyRecord {
  id: string
  ownerId: string
  status: PropertyStatus
  step: number
  createdAt: string
  updatedAt: string
  data: PropertyFormData
}