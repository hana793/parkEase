import { getIndiaDateKeyDaysAgo } from '../utils/formatDate'
import type { CustomerNotification } from '../types/customerNotification.types'

function createdAt(daysAgo: number, time: string): string {
  return `${getIndiaDateKeyDaysAgo(daysAgo)}T${time}:00+05:30`
}

export const customerNotificationsDemoData: CustomerNotification[] = [
  {
    id: 'DEMO-NOTIFICATION-001',
    title: 'Sample booking update',
    description:
      'A sample booking at Madhapur Central Parking is shown as confirmed in the demo booking history.',
    category: 'booking-update',
    createdAt: createdAt(0, '10:30'),
    isRead: false,
  },
  {
    id: 'DEMO-NOTIFICATION-002',
    title: 'Sample parking reminder',
    description:
      'This reminder is for a demo parking visit at HITEC City Parking. Check My Bookings for the sample details.',
    category: 'parking-reminder',
    createdAt: createdAt(1, '18:15'),
    isRead: false,
  },
  {
    id: 'DEMO-NOTIFICATION-003',
    title: 'Welcome to the ParkEase demo',
    description:
      'This notification center contains sample records only. It does not send live alerts or booking updates.',
    category: 'general-announcement',
    createdAt: createdAt(2, '09:00'),
    isRead: true,
  },
  {
    id: 'DEMO-NOTIFICATION-004',
    title: 'Sample booking marked complete',
    description:
      'A sample booking at Gachibowli Parking Hub appears as completed in the demo booking history.',
    category: 'booking-update',
    createdAt: createdAt(4, '14:45'),
    isRead: true,
  },
  {
    id: 'DEMO-NOTIFICATION-005',
    title: 'Sample reminder preference',
    description:
      'Parking reminders here are examples for the interface and are not generated from live bookings.',
    category: 'parking-reminder',
    createdAt: createdAt(6, '11:20'),
    isRead: false,
  },
]
