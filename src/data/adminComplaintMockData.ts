export type AdminComplaintStatus = 'Open' | 'In Progress' | 'Resolved' | 'Rejected'
export type AdminComplaintCategory =
  | 'Parking experience'
  | 'Payment'
  | 'Property / owner'
  | 'Other'
export type AdminComplaintReporterType = 'Customer' | 'Owner'

export interface AdminComplaintEvidence {
  id: string
  fileName: string
  fileType: 'Image' | 'Document'
  description: string
}

export interface AdminComplaintRecord {
  id: string
  subject: string
  category: AdminComplaintCategory
  status: AdminComplaintStatus
  submittedAt: string
  description: string
  reporterType: AdminComplaintReporterType
  reporterId: string
  bookingId?: string
  propertyId?: string
  evidence: AdminComplaintEvidence[]
  adminResponse?: string
  resolutionDetails?: string
}

export const adminComplaintRecords: AdminComplaintRecord[] = [
  {
    id: 'DEMO-CMP-2026-001',
    subject: 'Entry instructions were unclear',
    category: 'Parking experience',
    status: 'Open',
    submittedAt: '2026-12-15T09:32:00+05:30',
    description: 'The demonstration report says the parking entrance directions were difficult to find.',
    reporterType: 'Customer',
    reporterId: 'CUS-1001',
    bookingId: 'ADMIN-BKG-5101',
    propertyId: 'PROP-3001',
    evidence: [
      {
        id: 'DEMO-EVID-001-A',
        fileName: 'demo-entry-signage.png',
        fileType: 'Image',
        description: 'Fictional attachment metadata; no image file is provided.',
      },
    ],
  },
  {
    id: 'DEMO-CMP-2026-002',
    subject: 'Listing details need review',
    category: 'Property / owner',
    status: 'In Progress',
    submittedAt: '2026-12-15T11:10:00+05:30',
    description: 'The demonstration owner asks for an administrative review of the property listing details.',
    reporterType: 'Owner',
    reporterId: 'OWN-2002',
    propertyId: 'PROP-3001',
    evidence: [
      {
        id: 'DEMO-EVID-002-A',
        fileName: 'demo-listing-notes.pdf',
        fileType: 'Document',
        description: 'Fictional attachment metadata; no document file is provided.',
      },
    ],
    adminResponse: 'Demonstration response: this report is marked as being reviewed.',
  },
  {
    id: 'DEMO-CMP-2026-003',
    subject: 'Question about booking time details',
    category: 'Payment',
    status: 'Resolved',
    submittedAt: '2026-12-14T15:42:00+05:30',
    description: 'The demonstration customer asks for clarification about the time shown for a reservation.',
    reporterType: 'Customer',
    reporterId: 'CUS-1003',
    bookingId: 'ADMIN-BKG-5103',
    propertyId: 'PROP-3002',
    evidence: [],
    adminResponse: 'Demonstration response: the sample booking details were reviewed.',
    resolutionDetails: 'Demonstration resolution note only; no customer contact or booking change occurred.',
  },
  {
    id: 'DEMO-CMP-2026-004',
    subject: 'Refund query for a past reservation',
    category: 'Payment',
    status: 'Rejected',
    submittedAt: '2026-12-14T12:06:00+05:30',
    description: 'The demonstration customer submitted a question about a previously refunded booking.',
    reporterType: 'Customer',
    reporterId: 'CUS-1006',
    bookingId: 'ADMIN-BKG-5106',
    propertyId: 'PROP-3005',
    evidence: [
      {
        id: 'DEMO-EVID-004-A',
        fileName: 'demo-payment-summary.png',
        fileType: 'Image',
        description: 'Fictional attachment metadata; no image file is provided.',
      },
    ],
    adminResponse: 'Demonstration response: this sample report is marked rejected for interface testing.',
    resolutionDetails: 'Demonstration rejection note only; no real complaint decision was made.',
  },
  {
    id: 'DEMO-CMP-2026-005',
    subject: 'Request to review property information',
    category: 'Property / owner',
    status: 'Open',
    submittedAt: '2026-12-13T16:25:00+05:30',
    description: 'The demonstration owner requests a review of the public-facing property information.',
    reporterType: 'Owner',
    reporterId: 'OWN-2003',
    propertyId: 'PROP-3004',
    evidence: [],
  },
  {
    id: 'DEMO-CMP-2026-006',
    subject: 'Reservation information appears inconsistent',
    category: 'Parking experience',
    status: 'In Progress',
    submittedAt: '2026-12-12T10:18:00+05:30',
    description: 'The demonstration customer reports that a reservation summary did not match their expectation.',
    reporterType: 'Customer',
    reporterId: 'CUS-1002',
    bookingId: 'ADMIN-BKG-5102',
    propertyId: 'PROP-3003',
    evidence: [
      {
        id: 'DEMO-EVID-006-A',
        fileName: 'demo-reservation-summary.png',
        fileType: 'Image',
        description: 'Fictional attachment metadata; no image file is provided.',
      },
    ],
    adminResponse: 'Demonstration response: the sample report is being reviewed locally.',
  },
  {
    id: 'DEMO-CMP-2026-007',
    subject: 'Question about property listing',
    category: 'Other',
    status: 'Resolved',
    submittedAt: '2026-12-11T13:50:00+05:30',
    description: 'The demonstration owner submitted a general question regarding a listed property.',
    reporterType: 'Owner',
    reporterId: 'OWN-2005',
    propertyId: 'PROP-3002',
    evidence: [],
    adminResponse: 'Demonstration response: the sample question has been reviewed.',
    resolutionDetails: 'Demonstration note only; no property details were changed.',
  },
  {
    id: 'DEMO-CMP-2026-008',
    subject: 'Payment attempt query',
    category: 'Payment',
    status: 'Rejected',
    submittedAt: '2026-12-10T08:45:00+05:30',
    description: 'The demonstration customer asks about a failed payment attempt linked to a booking.',
    reporterType: 'Customer',
    reporterId: 'CUS-1007',
    bookingId: 'ADMIN-BKG-5107',
    propertyId: 'PROP-3002',
    evidence: [],
    adminResponse: 'Demonstration response: this sample report is marked rejected for display purposes.',
    resolutionDetails: 'Demonstration rejection note only; no real complaint decision was made.',
  },
]
