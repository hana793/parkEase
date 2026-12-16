import type {
  ParkingStructureType,
  PropertyAmenity,
  PropertyBasicInformation,
  PropertyCapacityPricing,
  PropertyCategory,
  PropertyFormData,
  PropertyLocationDetails,
  PropertyOperatingHours,
  PropertyStatus,
} from '../types/property.types'
import type { AdminBookingRecord } from '../types/admin.types'

export type AdminCustomerStatus = 'Active' | 'Inactive'
export type AdminOwnerVerificationStatus = 'Verified' | 'Pending' | 'Rejected'
export type AdminPropertyApprovalStatus = Extract<
  PropertyStatus,
  'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED'
>

export interface AdminCustomerRecord {
  id: string
  name: string
  email: string
  phone: string
  registeredAt: string
  status: AdminCustomerStatus
}

export interface AdminOwnerProperty {
  name: string
  location: string
  status: 'Approved' | 'Pending approval'
}

export interface AdminOwnerVerificationDocument {
  id: string
  name: string
  documentType: 'Identity document' | 'Business permit' | 'Proof of address'
  submittedAt: string
  reviewStatus: 'Submitted' | 'Reviewed'
}

export interface AdminOwnerRecord {
  id: string
  name: string
  email: string
  phone: string
  registeredAt: string
  verificationStatus: AdminOwnerVerificationStatus
  verificationSubmittedAt: string
  verificationDocuments: AdminOwnerVerificationDocument[]
  properties: AdminOwnerProperty[]
}

export type AdminPropertyApprovalData = Pick<
  PropertyFormData,
  'basic' | 'location' | 'capacity' | 'amenities' | 'operatingHours'
>

export interface AdminPropertyApprovalRecord {
  id: string
  ownerId: string
  status: AdminPropertyApprovalStatus
  submittedAt: string
  data: AdminPropertyApprovalData
}

function createLocation(
  addressLine1: string,
  addressLine2: string,
  area: string,
  city: string,
  district: string,
  state: string,
  pinCode: string,
  landmark: string,
  entranceInstructions: string,
): PropertyLocationDetails {
  return {
    addressLine1,
    addressLine2,
    area,
    city,
    district,
    state,
    pinCode,
    country: 'India',
    landmark,
    latitude: '',
    longitude: '',
    googleMapsUrl: '',
    entranceInstructions,
  }
}

function createOperatingHours(
  openingTime: string,
  closingTime: string,
  open24Hours = false,
): PropertyOperatingHours {
  const weekdays = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
  ] as const

  return {
    open24Hours,
    schedule: weekdays.map((day) => ({
      day,
      isOpen: true,
      openingTime,
      closingTime,
    })),
    parkingRules: 'Park only in the allocated space and follow on-site staff instructions.',
    maximumVehicleHeight: '2.1 m',
    vehicleRestrictions: 'Cars only',
    overnightParkingAllowed: false,
    advanceBookingAllowed: true,
    arrivalGracePeriodMinutes: '15',
  }
}

function createPropertyDetails(
  name: string,
  description: string,
  category: PropertyCategory,
  structureType: ParkingStructureType,
  contactName: string,
  contactMobile: string,
  contactEmail: string,
  location: PropertyLocationDetails,
  totalPhysicalSpaces: string,
  allocatedSpaces: string,
  hourlyPrice: string,
  dailyPrice: string,
  minimumBookingHours: string,
  maximumBookingHours: string,
  amenities: PropertyAmenity[],
  operatingHours: PropertyOperatingHours,
): AdminPropertyApprovalData {
  const basic: PropertyBasicInformation = {
    name,
    description,
    category,
    structureType,
    vehicleType: 'Car',
    contactName,
    contactMobile,
    contactEmail,
  }
  const capacity: PropertyCapacityPricing = {
    totalPhysicalSpaces,
    allocatedSpaces,
    hourlyPrice,
    dailyPrice,
    minimumBookingHours,
    maximumBookingHours,
  }

  return { basic, location, capacity, amenities, operatingHours }
}

export const adminCustomerRecords: AdminCustomerRecord[] = [
  {
    id: 'CUS-1001',
    name: 'Alex Morgan',
    email: 'alex.morgan@example.test',
    phone: '+1 (202) 555-0101',
    registeredAt: '2025-11-18',
    status: 'Active',
  },
  {
    id: 'CUS-1002',
    name: 'Jamie Rivera',
    email: 'jamie.rivera@example.test',
    phone: '+1 (202) 555-0102',
    registeredAt: '2025-10-04',
    status: 'Active',
  },
  {
    id: 'CUS-1003',
    name: 'Taylor Bennett',
    email: 'taylor.bennett@example.test',
    phone: '+1 (202) 555-0103',
    registeredAt: '2025-09-22',
    status: 'Inactive',
  },
  {
    id: 'CUS-1004',
    name: 'Jordan Kim',
    email: 'jordan.kim@example.test',
    phone: '+1 (202) 555-0104',
    registeredAt: '2025-08-13',
    status: 'Active',
  },
  {
    id: 'CUS-1005',
    name: 'Casey Patel',
    email: 'casey.patel@example.test',
    phone: '+1 (202) 555-0105',
    registeredAt: '2025-07-29',
    status: 'Active',
  },
  {
    id: 'CUS-1006',
    name: 'Riley Chen',
    email: 'riley.chen@example.test',
    phone: '+1 (202) 555-0106',
    registeredAt: '2025-06-11',
    status: 'Inactive',
  },
  {
    id: 'CUS-1007',
    name: 'Morgan Ellis',
    email: 'morgan.ellis@example.test',
    phone: '+1 (202) 555-0107',
    registeredAt: '2025-05-02',
    status: 'Active',
  },
  {
    id: 'CUS-1008',
    name: 'Sam Parker',
    email: 'sam.parker@example.test',
    phone: '+1 (202) 555-0108',
    registeredAt: '2025-04-17',
    status: 'Active',
  },
]

export const adminOwnerRecords: AdminOwnerRecord[] = [
  {
    id: 'OWN-2001',
    name: 'Cameron Brooks',
    email: 'cameron.brooks@example.test',
    phone: '+1 (202) 555-0201',
    registeredAt: '2025-11-21',
    verificationStatus: 'Verified',
    verificationSubmittedAt: '2025-11-22',
    verificationDocuments: [
      {
        id: 'DOC-2001-A',
        name: 'Cameron Brooks identity document',
        documentType: 'Identity document',
        submittedAt: '2025-11-22',
        reviewStatus: 'Reviewed',
      },
      {
        id: 'DOC-2001-B',
        name: 'Central Plaza business permit',
        documentType: 'Business permit',
        submittedAt: '2025-11-22',
        reviewStatus: 'Reviewed',
      },
    ],
    properties: [
      { name: 'Central Plaza Garage', location: 'Downtown', status: 'Approved' },
      { name: 'Market Street Lot', location: 'Market District', status: 'Approved' },
    ],
  },
  {
    id: 'OWN-2002',
    name: 'Drew Thompson',
    email: 'drew.thompson@example.test',
    phone: '+1 (202) 555-0202',
    registeredAt: '2025-10-12',
    verificationStatus: 'Pending',
    verificationSubmittedAt: '2025-12-15',
    verificationDocuments: [
      {
        id: 'DOC-2002-A',
        name: 'Drew Thompson identity document',
        documentType: 'Identity document',
        submittedAt: '2025-12-15',
        reviewStatus: 'Submitted',
      },
      {
        id: 'DOC-2002-B',
        name: 'Riverside business permit',
        documentType: 'Business permit',
        submittedAt: '2025-12-15',
        reviewStatus: 'Submitted',
      },
    ],
    properties: [
      { name: 'Riverside Parking', location: 'Riverside', status: 'Pending approval' },
    ],
  },
  {
    id: 'OWN-2003',
    name: 'Avery Foster',
    email: 'avery.foster@example.test',
    phone: '+1 (202) 555-0203',
    registeredAt: '2025-09-08',
    verificationStatus: 'Verified',
    verificationSubmittedAt: '2025-09-10',
    verificationDocuments: [
      {
        id: 'DOC-2003-A',
        name: 'Avery Foster identity document',
        documentType: 'Identity document',
        submittedAt: '2025-09-10',
        reviewStatus: 'Reviewed',
      },
      {
        id: 'DOC-2003-B',
        name: 'Northgate business permit',
        documentType: 'Business permit',
        submittedAt: '2025-09-10',
        reviewStatus: 'Reviewed',
      },
    ],
    properties: [
      { name: 'Northgate Business Park', location: 'Northgate', status: 'Approved' },
    ],
  },
  {
    id: 'OWN-2004',
    name: 'Reese Wallace',
    email: 'reese.wallace@example.test',
    phone: '+1 (202) 555-0204',
    registeredAt: '2025-08-16',
    verificationStatus: 'Rejected',
    verificationSubmittedAt: '2025-08-17',
    verificationDocuments: [
      {
        id: 'DOC-2004-A',
        name: 'Reese Wallace identity document',
        documentType: 'Identity document',
        submittedAt: '2025-08-17',
        reviewStatus: 'Reviewed',
      },
    ],
    properties: [],
  },
  {
    id: 'OWN-2005',
    name: 'Quinn Murphy',
    email: 'quinn.murphy@example.test',
    phone: '+1 (202) 555-0205',
    registeredAt: '2025-07-03',
    verificationStatus: 'Pending',
    verificationSubmittedAt: '2025-12-14',
    verificationDocuments: [
      {
        id: 'DOC-2005-A',
        name: 'Quinn Murphy identity document',
        documentType: 'Identity document',
        submittedAt: '2025-12-14',
        reviewStatus: 'Submitted',
      },
      {
        id: 'DOC-2005-B',
        name: 'Harbor Point business permit',
        documentType: 'Business permit',
        submittedAt: '2025-12-14',
        reviewStatus: 'Submitted',
      },
      {
        id: 'DOC-2005-C',
        name: 'Quinn Murphy proof of address',
        documentType: 'Proof of address',
        submittedAt: '2025-12-14',
        reviewStatus: 'Submitted',
      },
    ],
    properties: [
      { name: 'Harbor Point Parking', location: 'Harbor Point', status: 'Pending approval' },
      { name: 'Eastside Garage', location: 'Eastside', status: 'Approved' },
    ],
  },
  {
    id: 'OWN-2006',
    name: 'Skyler Reed',
    email: 'skyler.reed@example.test',
    phone: '+1 (202) 555-0206',
    registeredAt: '2025-05-25',
    verificationStatus: 'Verified',
    verificationSubmittedAt: '2025-05-26',
    verificationDocuments: [
      {
        id: 'DOC-2006-A',
        name: 'Skyler Reed identity document',
        documentType: 'Identity document',
        submittedAt: '2025-05-26',
        reviewStatus: 'Reviewed',
      },
      {
        id: 'DOC-2006-B',
        name: 'West End business permit',
        documentType: 'Business permit',
        submittedAt: '2025-05-26',
        reviewStatus: 'Reviewed',
      },
    ],
    properties: [
      { name: 'West End Parking', location: 'West End', status: 'Approved' },
    ],
  },
]

export const adminPropertyApprovalRecords: AdminPropertyApprovalRecord[] = [
  {
    id: 'PROP-3001',
    ownerId: 'OWN-2002',
    status: 'PENDING_APPROVAL',
    submittedAt: '2025-12-15',
    data: createPropertyDetails(
      'Riverside Secure Parking',
      'A monitored multi-level parking facility serving the Riverside business district.',
      'Commercial Building',
      'Multi-Level Parking',
      'Drew Thompson',
      '+1 (202) 555-0202',
      'drew.thompson@example.test',
      createLocation(
        '120 Riverwalk Avenue',
        'Building B, Level 1',
        'Riverside',
        'Hyderabad',
        'Rangareddy',
        'Telangana',
        '500032',
        'Opposite Riverside Plaza',
        'Enter from the south gate on Riverwalk Avenue.',
      ),
      '180',
      '150',
      '40',
      '280',
      '1',
      '24',
      ['CCTV Surveillance', 'Security Guard', 'Covered Parking', 'EV Charging', 'Lighting'],
      createOperatingHours('06:00', '23:00'),
    ),
  },
  {
    id: 'PROP-3002',
    ownerId: 'OWN-2005',
    status: 'PENDING_APPROVAL',
    submittedAt: '2025-12-14',
    data: createPropertyDetails(
      'Harbor Point Parking Deck',
      'Convenient covered parking with accessible spaces near the Harbor Point offices.',
      'Office Building',
      'Covered Parking',
      'Quinn Murphy',
      '+1 (202) 555-0205',
      'quinn.murphy@example.test',
      createLocation(
        '45 Harbor Point Road',
        'Ground floor',
        'Harbor Point',
        'Hyderabad',
        'Rangareddy',
        'Telangana',
        '500081',
        'Next to Harbor Point Tower',
        'Use the marked entrance beside the visitor drop-off.',
      ),
      '96',
      '82',
      '35',
      '240',
      '1',
      '12',
      ['CCTV Surveillance', 'Covered Parking', 'Wheelchair Accessible', 'Lighting'],
      createOperatingHours('05:30', '23:30'),
    ),
  },
  {
    id: 'PROP-3003',
    ownerId: 'OWN-2001',
    status: 'APPROVED',
    submittedAt: '2025-11-24',
    data: createPropertyDetails(
      'Central Plaza Garage',
      'Secure public garage with staffed entry and electric vehicle charging.',
      'Shopping Mall',
      'Basement Parking',
      'Cameron Brooks',
      '+1 (202) 555-0201',
      'cameron.brooks@example.test',
      createLocation(
        '8 Central Plaza',
        'Basement levels B1 and B2',
        'Downtown',
        'Hyderabad',
        'Hyderabad',
        'Telangana',
        '500001',
        'Central Plaza main entrance',
        'Follow the blue parking signs to the basement ramp.',
      ),
      '240',
      '210',
      '50',
      '350',
      '1',
      '24',
      ['CCTV Surveillance', 'Security Guard', 'Covered Parking', 'EV Charging', 'Valet Parking', 'Restroom'],
      createOperatingHours('00:00', '23:59', true),
    ),
  },
  {
    id: 'PROP-3004',
    ownerId: 'OWN-2003',
    status: 'APPROVED',
    submittedAt: '2025-09-14',
    data: createPropertyDetails(
      'Northgate Business Park Lot',
      'Open-air parking for visitors and tenants of the Northgate business campus.',
      'Office Building',
      'Open Parking',
      'Avery Foster',
      '+1 (202) 555-0203',
      'avery.foster@example.test',
      createLocation(
        '72 Northgate Boulevard',
        '',
        'Northgate',
        'Hyderabad',
        'Medchal-Malkajgiri',
        'Telangana',
        '500081',
        'Northgate campus reception',
        'Use the visitor lane at the east entrance.',
      ),
      '120',
      '100',
      '30',
      '200',
      '1',
      '10',
      ['CCTV Surveillance', 'Security Guard', 'Lighting', 'Wheelchair Accessible'],
      createOperatingHours('07:00', '22:00'),
    ),
  },
  {
    id: 'PROP-3005',
    ownerId: 'OWN-2004',
    status: 'REJECTED',
    submittedAt: '2025-08-19',
    data: createPropertyDetails(
      'West Market Open Lot',
      'Open parking area proposed for short-stay market visitors.',
      'Private Parking Lot',
      'Open Parking',
      'Reese Wallace',
      '+1 (202) 555-0204',
      'reese.wallace@example.test',
      createLocation(
        '19 West Market Street',
        '',
        'West Market',
        'Hyderabad',
        'Hyderabad',
        'Telangana',
        '500003',
        'Across from the public market',
        'Entry is from the west side service road.',
      ),
      '48',
      '40',
      '25',
      '160',
      '1',
      '8',
      ['Lighting', 'CCTV Surveillance'],
      createOperatingHours('08:00', '20:00'),
    ),
  },
]

export const adminBookingRecords: AdminBookingRecord[] = [
  {
    id: 'ADMIN-BKG-5101',
    bookingReference: 'BK-2026-5101',
    customerId: 'CUS-1001',
    propertyId: 'PROP-3001',
    vehicleNumber: 'TS 09 AB 4210',
    vehicleType: 'Car',
    bookingCreatedAt: '2026-12-15T09:18:00+05:30',
    arrivalAt: '2026-12-16T14:00:00+05:30',
    parkingEndAt: '2026-12-16T18:00:00+05:30',
    durationHours: 4,
    amount: 160,
    paymentStatus: 'Paid',
    transactionReference: 'DEMO-TXN-81001',
    status: 'Confirmed',
  },
  {
    id: 'ADMIN-BKG-5102',
    bookingReference: 'BK-2026-5102',
    customerId: 'CUS-1002',
    propertyId: 'PROP-3003',
    vehicleNumber: 'TS 08 CD 5824',
    vehicleType: 'SUV',
    bookingCreatedAt: '2026-12-16T07:42:00+05:30',
    arrivalAt: '2026-12-16T08:00:00+05:30',
    parkingEndAt: '2026-12-16T11:00:00+05:30',
    durationHours: 3,
    amount: 150,
    paymentStatus: 'Paid',
    transactionReference: 'DEMO-TXN-81002',
    status: 'Checked In',
  },
  {
    id: 'ADMIN-BKG-5103',
    bookingReference: 'BK-2026-5103',
    customerId: 'CUS-1003',
    propertyId: 'PROP-3002',
    vehicleNumber: 'TS 07 EF 1936',
    vehicleType: 'Car',
    bookingCreatedAt: '2026-12-15T18:26:00+05:30',
    arrivalAt: '2026-12-18T10:00:00+05:30',
    parkingEndAt: '2026-12-18T13:00:00+05:30',
    durationHours: 3,
    amount: 105,
    paymentStatus: 'Pending',
    status: 'Confirmed',
  },
  {
    id: 'ADMIN-BKG-5104',
    bookingReference: 'BK-2026-5104',
    customerId: 'CUS-1004',
    propertyId: 'PROP-3004',
    vehicleNumber: 'TS 10 GH 7341',
    vehicleType: 'Car',
    bookingCreatedAt: '2026-12-15T12:05:00+05:30',
    arrivalAt: '2026-12-15T13:00:00+05:30',
    parkingEndAt: '2026-12-15T16:00:00+05:30',
    durationHours: 3,
    amount: 90,
    paymentStatus: 'Paid',
    transactionReference: 'DEMO-TXN-81004',
    status: 'Completed',
  },
  {
    id: 'ADMIN-BKG-5105',
    bookingReference: 'BK-2026-5105',
    customerId: 'CUS-1005',
    propertyId: 'PROP-3001',
    vehicleNumber: 'TS 11 JK 2980',
    vehicleType: 'SUV',
    bookingCreatedAt: '2026-12-14T16:34:00+05:30',
    arrivalAt: '2026-12-15T07:00:00+05:30',
    parkingEndAt: '2026-12-15T13:00:00+05:30',
    durationHours: 6,
    amount: 240,
    paymentStatus: 'Paid',
    transactionReference: 'DEMO-TXN-81005',
    status: 'Completed',
  },
  {
    id: 'ADMIN-BKG-5106',
    bookingReference: 'BK-2026-5106',
    customerId: 'CUS-1006',
    propertyId: 'PROP-3005',
    vehicleNumber: 'TS 12 LM 8107',
    vehicleType: 'Motorcycle',
    bookingCreatedAt: '2026-12-14T11:15:00+05:30',
    arrivalAt: '2026-12-14T12:00:00+05:30',
    parkingEndAt: '2026-12-14T14:00:00+05:30',
    durationHours: 2,
    amount: 50,
    paymentStatus: 'Refunded',
    transactionReference: 'DEMO-TXN-81006',
    status: 'Completed',
  },
  {
    id: 'ADMIN-BKG-5107',
    bookingReference: 'BK-2026-5107',
    customerId: 'CUS-1007',
    propertyId: 'PROP-3002',
    vehicleNumber: 'TS 09 NP 4652',
    vehicleType: 'Car',
    bookingCreatedAt: '2026-12-13T10:11:00+05:30',
    arrivalAt: '2026-12-17T09:00:00+05:30',
    parkingEndAt: '2026-12-17T12:00:00+05:30',
    durationHours: 3,
    amount: 105,
    paymentStatus: 'Failed',
    status: 'Confirmed',
  },
  {
    id: 'ADMIN-BKG-5108',
    bookingReference: 'BK-2026-5108',
    customerId: 'CUS-1008',
    propertyId: 'PROP-3003',
    vehicleNumber: 'TS 08 QR 6193',
    vehicleType: 'Car',
    bookingCreatedAt: '2026-12-12T14:50:00+05:30',
    arrivalAt: '2026-12-13T09:00:00+05:30',
    parkingEndAt: '2026-12-13T12:00:00+05:30',
    durationHours: 3,
    amount: 150,
    paymentStatus: 'Paid',
    transactionReference: 'DEMO-TXN-81008',
    status: 'Cancelled',
    cancellation: {
      cancelledAt: '2026-12-12T15:10:00+05:30',
      cancelledBy: 'Admin demonstration',
      reason: 'Customer requested cancellation.',
    },
  },
  {
    id: 'ADMIN-BKG-5109',
    bookingReference: 'BK-2026-5109',
    customerId: 'CUS-1001',
    propertyId: 'PROP-3004',
    vehicleNumber: 'TS 09 AB 4210',
    vehicleType: 'Car',
    bookingCreatedAt: '2026-12-11T08:22:00+05:30',
    arrivalAt: '2026-12-11T10:00:00+05:30',
    parkingEndAt: '2026-12-11T15:00:00+05:30',
    durationHours: 5,
    amount: 150,
    paymentStatus: 'Paid',
    transactionReference: 'DEMO-TXN-81009',
    status: 'Completed',
  },
  {
    id: 'ADMIN-BKG-5110',
    bookingReference: 'BK-2026-5110',
    customerId: 'CUS-1002',
    propertyId: 'PROP-3005',
    vehicleNumber: 'TS 08 CD 5824',
    vehicleType: 'SUV',
    bookingCreatedAt: '2026-12-10T17:03:00+05:30',
    arrivalAt: '2026-12-10T18:00:00+05:30',
    parkingEndAt: '2026-12-10T20:00:00+05:30',
    durationHours: 2,
    amount: 50,
    paymentStatus: 'Refunded',
    transactionReference: 'DEMO-TXN-81010',
    status: 'Cancelled',
    cancellation: {
      cancelledAt: '2026-12-10T17:20:00+05:30',
      cancelledBy: 'Admin demonstration',
      reason: 'Booking cancelled before arrival.',
    },
  },
  {
    id: 'ADMIN-BKG-5111',
    bookingReference: 'BK-2026-5111',
    customerId: 'CUS-1003',
    propertyId: 'PROP-3001',
    vehicleNumber: 'TS 07 EF 1936',
    vehicleType: 'Car',
    bookingCreatedAt: '2026-12-09T13:28:00+05:30',
    arrivalAt: '2026-12-09T14:00:00+05:30',
    parkingEndAt: '2026-12-09T17:00:00+05:30',
    durationHours: 3,
    amount: 120,
    paymentStatus: 'Paid',
    transactionReference: 'DEMO-TXN-81011',
    status: 'Completed',
  },
  {
    id: 'ADMIN-BKG-5112',
    bookingReference: 'BK-2026-5112',
    customerId: 'CUS-1004',
    propertyId: 'PROP-3002',
    vehicleNumber: 'TS 10 GH 7341',
    vehicleType: 'Motorcycle',
    bookingCreatedAt: '2026-12-08T09:44:00+05:30',
    arrivalAt: '2026-12-19T08:00:00+05:30',
    parkingEndAt: '2026-12-19T11:00:00+05:30',
    durationHours: 3,
    amount: 75,
    paymentStatus: 'Pending',
    status: 'Confirmed',
  },
]
