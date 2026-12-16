import { OWNER_COMMISSION_RATE } from '../utils/financials'

export type AdminSettlementStatus = 'Demo Pending' | 'Demo Completed'

export interface AdminSettlementRecord {
  id: string
  ownerId: string
  bookingIds: string[]
  periodStart: string
  periodEnd: string
  settlementDate: string
  status: AdminSettlementStatus
}

export const ADMIN_DEMO_COMMISSION_RATE = OWNER_COMMISSION_RATE

export const adminSettlementRecords: AdminSettlementRecord[] = [
  {
    id: 'DEMO-SET-2026-001',
    ownerId: 'OWN-2002',
    bookingIds: ['ADMIN-BKG-5101'],
    periodStart: '2026-12-15',
    periodEnd: '2026-12-15',
    settlementDate: '2026-12-16T10:00:00+05:30',
    status: 'Demo Pending',
  },
  {
    id: 'DEMO-SET-2026-002',
    ownerId: 'OWN-2001',
    bookingIds: ['ADMIN-BKG-5102'],
    periodStart: '2026-12-16',
    periodEnd: '2026-12-16',
    settlementDate: '2026-12-16T10:30:00+05:30',
    status: 'Demo Pending',
  },
  {
    id: 'DEMO-SET-2026-003',
    ownerId: 'OWN-2003',
    bookingIds: ['ADMIN-BKG-5104'],
    periodStart: '2026-12-15',
    periodEnd: '2026-12-15',
    settlementDate: '2026-12-15T18:30:00+05:30',
    status: 'Demo Completed',
  },
  {
    id: 'DEMO-SET-2026-004',
    ownerId: 'OWN-2002',
    bookingIds: ['ADMIN-BKG-5105', 'ADMIN-BKG-5111'],
    periodStart: '2026-12-08',
    periodEnd: '2026-12-14',
    settlementDate: '2026-12-16T11:00:00+05:30',
    status: 'Demo Pending',
  },
  {
    id: 'DEMO-SET-2026-005',
    ownerId: 'OWN-2003',
    bookingIds: ['ADMIN-BKG-5109'],
    periodStart: '2026-12-11',
    periodEnd: '2026-12-11',
    settlementDate: '2026-12-12T11:00:00+05:30',
    status: 'Demo Completed',
  },
  {
    id: 'DEMO-SET-2026-006',
    ownerId: 'OWN-2004',
    bookingIds: ['ADMIN-BKG-5106'],
    periodStart: '2026-12-14',
    periodEnd: '2026-12-14',
    settlementDate: '2026-12-15T12:15:00+05:30',
    status: 'Demo Pending',
  },
]
