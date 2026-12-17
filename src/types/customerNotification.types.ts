export type CustomerNotificationCategory =
  | 'booking-update'
  | 'parking-reminder'
  | 'general-announcement'

export interface CustomerNotification {
  id: string
  title: string
  description: string
  category: CustomerNotificationCategory
  createdAt: string
  isRead: boolean
}

export type CustomerNotificationFilter = 'all' | 'read' | 'unread'

export interface CustomerNotificationsOutletContext {
  notifications: CustomerNotification[]
  markNotificationRead: (id: string, isRead: boolean) => void
  markAllNotificationsRead: () => void
  deleteNotification: (id: string) => void
}
