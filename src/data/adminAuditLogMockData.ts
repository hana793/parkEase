export type AdminAuditModule =
  | 'Dashboard'
  | 'Customers'
  | 'Parking Owners'
  | 'Owner Verification'
  | 'Property Approval'
  | 'Bookings'
  | 'Payments'
  | 'Settlements'
  | 'Complaints'
  | 'Reports & Analytics'
  | 'Audit Logs'

export type AdminAuditActionType =
  | 'View'
  | 'Review'
  | 'Export'
  | 'Filter'
  | 'Demo Update'
  | 'System'

export type AdminAuditActivityType = 'Admin Action' | 'System Demo Event'

export interface AdminAuditActor {
  id: string
  name: string
  role: 'Fictional Administrator' | 'Fictional Demonstration Process'
}

export interface AdminAuditMetadata {
  demonstrationReference: string
  source: 'Fictional Admin Audit Logs dataset'
  persistence: 'Not persisted'
  effect: 'No actual action or system change occurred'
}

export interface AdminAuditLogRecord {
  id: string
  actor: AdminAuditActor
  action: string
  actionType: AdminAuditActionType
  module: AdminAuditModule
  description: string
  relatedRecordId?: string
  occurredAt: string
  activityType: AdminAuditActivityType
  metadata: AdminAuditMetadata
  isDemonstration: true
}

export const ADMIN_AUDIT_DEMO_DATASET_NAME = 'Fictional Admin Audit Logs demonstration data'

const demoAdmins: Record<'A' | 'B' | 'C', AdminAuditActor> = {
  A: { id: 'DEMO-ADMIN-A', name: 'Demo Admin A', role: 'Fictional Administrator' },
  B: { id: 'DEMO-ADMIN-B', name: 'Demo Admin B', role: 'Fictional Administrator' },
  C: { id: 'DEMO-ADMIN-C', name: 'Demo Admin C', role: 'Fictional Administrator' },
}

const demoSystem: AdminAuditActor = {
  id: 'DEMO-SYSTEM',
  name: 'Demo System',
  role: 'Fictional Demonstration Process',
}

function createMetadata(reference: string): AdminAuditMetadata {
  return {
    demonstrationReference: reference,
    source: 'Fictional Admin Audit Logs dataset',
    persistence: 'Not persisted',
    effect: 'No actual action or system change occurred',
  }
}

export const adminAuditLogRecords: AdminAuditLogRecord[] = [
  {
    id: 'DEMO-LOG-2026-001',
    actor: demoAdmins.A,
    action: 'Viewed booking dashboard summary',
    actionType: 'View',
    module: 'Bookings',
    description: 'Fictional demonstration entry for a read-only booking overview.',
    relatedRecordId: 'DEMO-BOOK-001',
    occurredAt: '2026-12-16T09:14:00+05:30',
    activityType: 'Admin Action',
    metadata: createMetadata('DEMO-META-001'),
    isDemonstration: true,
  },
  {
    id: 'DEMO-LOG-2026-002',
    actor: demoAdmins.B,
    action: 'Reviewed verification queue preview',
    actionType: 'Review',
    module: 'Owner Verification',
    description: 'Fictional demonstration entry; no owner documents were reviewed.',
    relatedRecordId: 'DEMO-VERIFY-002',
    occurredAt: '2026-12-16T10:02:00+05:30',
    activityType: 'Admin Action',
    metadata: createMetadata('DEMO-META-002'),
    isDemonstration: true,
  },
  {
    id: 'DEMO-LOG-2026-003',
    actor: demoAdmins.C,
    action: 'Exported a sample analytics CSV',
    actionType: 'Export',
    module: 'Reports & Analytics',
    description: 'Fictional demonstration entry; no report was actually exported.',
    relatedRecordId: 'DEMO-REPORT-003',
    occurredAt: '2026-12-16T11:30:00+05:30',
    activityType: 'Admin Action',
    metadata: createMetadata('DEMO-META-003'),
    isDemonstration: true,
  },
  {
    id: 'DEMO-LOG-2026-004',
    actor: demoSystem,
    action: 'Prepared a fictional audit preview record',
    actionType: 'System',
    module: 'Audit Logs',
    description: 'Fictional system demonstration entry; this page does not create audit records.',
    occurredAt: '2026-12-16T00:15:00+05:30',
    activityType: 'System Demo Event',
    metadata: createMetadata('DEMO-META-004'),
    isDemonstration: true,
  },
  {
    id: 'DEMO-LOG-2026-005',
    actor: demoAdmins.A,
    action: 'Viewed payment record details',
    actionType: 'View',
    module: 'Payments',
    description: 'Fictional demonstration entry; no payment record was opened or changed.',
    relatedRecordId: 'DEMO-PAY-005',
    occurredAt: '2026-12-15T14:18:00+05:30',
    activityType: 'Admin Action',
    metadata: createMetadata('DEMO-META-005'),
    isDemonstration: true,
  },
  {
    id: 'DEMO-LOG-2026-006',
    actor: demoAdmins.C,
    action: 'Changed a demonstration complaint status selection',
    actionType: 'Demo Update',
    module: 'Complaints',
    description: 'Fictional demonstration entry; no complaint status was persisted or sent to a service.',
    relatedRecordId: 'DEMO-COMPLAINT-006',
    occurredAt: '2026-12-15T16:42:00+05:30',
    activityType: 'Admin Action',
    metadata: createMetadata('DEMO-META-006'),
    isDemonstration: true,
  },
  {
    id: 'DEMO-LOG-2026-007',
    actor: demoAdmins.B,
    action: 'Opened fictional customer details',
    actionType: 'View',
    module: 'Customers',
    description: 'Fictional demonstration entry; no real customer information was accessed.',
    relatedRecordId: 'DEMO-CUSTOMER-007',
    occurredAt: '2026-12-14T13:26:00+05:30',
    activityType: 'Admin Action',
    metadata: createMetadata('DEMO-META-007'),
    isDemonstration: true,
  },
  {
    id: 'DEMO-LOG-2026-008',
    actor: demoAdmins.A,
    action: 'Applied a property review filter',
    actionType: 'Filter',
    module: 'Property Approval',
    description: 'Fictional demonstration entry for previewing a property list filter.',
    relatedRecordId: 'DEMO-PROPERTY-008',
    occurredAt: '2026-12-13T10:11:00+05:30',
    activityType: 'Admin Action',
    metadata: createMetadata('DEMO-META-008'),
    isDemonstration: true,
  },
  {
    id: 'DEMO-LOG-2026-009',
    actor: demoAdmins.C,
    action: 'Viewed a settlement calculation preview',
    actionType: 'View',
    module: 'Settlements',
    description: 'Fictional demonstration entry; no settlement or payout was processed.',
    relatedRecordId: 'DEMO-SETTLEMENT-009',
    occurredAt: '2026-12-12T15:07:00+05:30',
    activityType: 'Admin Action',
    metadata: createMetadata('DEMO-META-009'),
    isDemonstration: true,
  },
  {
    id: 'DEMO-LOG-2026-010',
    actor: demoAdmins.B,
    action: 'Reviewed a sample owner profile',
    actionType: 'Review',
    module: 'Parking Owners',
    description: 'Fictional demonstration entry; no owner profile or verification record was changed.',
    relatedRecordId: 'DEMO-OWNER-010',
    occurredAt: '2026-12-11T11:33:00+05:30',
    activityType: 'Admin Action',
    metadata: createMetadata('DEMO-META-010'),
    isDemonstration: true,
  },
  {
    id: 'DEMO-LOG-2026-011',
    actor: demoAdmins.A,
    action: 'Viewed sample booking details',
    actionType: 'View',
    module: 'Bookings',
    description: 'Fictional demonstration entry; no real booking details were accessed.',
    relatedRecordId: 'DEMO-BOOK-011',
    occurredAt: '2026-12-10T09:48:00+05:30',
    activityType: 'Admin Action',
    metadata: createMetadata('DEMO-META-011'),
    isDemonstration: true,
  },
  {
    id: 'DEMO-LOG-2026-012',
    actor: demoAdmins.C,
    action: 'Opened dashboard filter preview',
    actionType: 'Filter',
    module: 'Dashboard',
    description: 'Fictional demonstration entry for previewing a dashboard filter.',
    relatedRecordId: 'DEMO-DASHBOARD-012',
    occurredAt: '2026-12-09T08:25:00+05:30',
    activityType: 'Admin Action',
    metadata: createMetadata('DEMO-META-012'),
    isDemonstration: true,
  },
]
