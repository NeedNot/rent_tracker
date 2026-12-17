import { Ban, CircleX } from 'lucide-react'

// how a cancelled or bounced entry is labelled wherever it shows
export const voidStyles = {
  cancelled: {
    label: 'Cancelled',
    badge: 'neutral',
    icon: CircleX,
    circle: 'bg-line-subtle text-ink-muted',
  },
  bounced: {
    label: 'Bounced',
    badge: 'danger',
    icon: Ban,
    circle: 'bg-danger-soft text-danger',
  },
} as const
