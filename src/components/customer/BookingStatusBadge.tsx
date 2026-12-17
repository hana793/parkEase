import StatusBadge from '../common/StatusBadge'
import type { CustomerBookingStatus } from '../../types/customerBooking.types'

interface BookingStatusBadgeProps {
  status: CustomerBookingStatus
}

const statusStyles: Record<CustomerBookingStatus, string> = {
  pending: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  confirmed: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  completed: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  cancelled: 'bg-slate-100 text-slate-600 ring-slate-500/20',
}

const statusLabels: Record<CustomerBookingStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

function BookingStatusBadge({ status }: BookingStatusBadgeProps) {
  return <StatusBadge className={statusStyles[status]}>{statusLabels[status]}</StatusBadge>
}

export default BookingStatusBadge
