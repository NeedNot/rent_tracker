import { WarningCircleIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

// the alert's icon sits in the title, so an alert can't go without one
type MessageProps = { children: ReactNode } & (
  { tone: 'info'; title?: string } | { tone: 'alert'; title: string }
)

export default function Message({ tone, title, children }: MessageProps) {
  const alert = tone === 'alert'

  return (
    <div
      role={alert ? 'alert' : undefined}
      className={cn(
        'flex flex-col gap-1.5 p-4 wrap-break-word',
        // a shadow, because browsers round a 1.5px border down to 1px
        alert
          ? 'bg-page shadow-[inset_0_0_0_1.5px_var(--border-color-danger)]'
          : 'bg-muted',
      )}
    >
      {title && (
        <div className="flex gap-2">
          {alert && (
            <WarningCircleIcon
              aria-hidden
              weight="fill"
              className="text-danger mt-px size-5 shrink-0"
            />
          )}
          <p className="type-body-strong min-w-0 flex-1">{title}</p>
        </div>
      )}
      <p className={cn('type-body', !alert && 'text-secondary')}>{children}</p>
    </div>
  )
}
