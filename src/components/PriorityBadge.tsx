import { PRIORITY_NAMES, type Priority } from '../store/types'

const LOOK: Record<Priority, string> = {
  rush: 'bg-ink text-paper font-bold',
  normal: 'border border-ink/60',
  low: 'text-ink/80',
}

export const PriorityBadge = ({ priority }: { priority: Priority }) => (
  <span className={`px-1.5 text-sm ${LOOK[priority]}`}>{PRIORITY_NAMES[priority]}</span>
)
