import { useEffect, useRef } from 'react'
import Button from '../../../components/ui/button'
import { cn } from '../../../lib/utils'
import { formatCents } from '../../../utils/currency'
import { unpaidReason, type UnpaidTenant } from '../types/unpaid-tenant'

type TaskCardProps = {
  tenant: UnpaidTenant
  today: string
  behind: number
  // Record payment is loading
  opening?: boolean
  onPaid: () => void
  onLater?: () => void
}

export default function TaskCard({
  tenant,
  today,
  behind,
  opening,
  onPaid,
  onLater,
}: TaskCardProps) {
  const paidButton = useRef<HTMLButtonElement>(null)
  const pressedLater = useRef(false)

  // the last tenant in the pile has no Later button to keep the focus on
  useEffect(() => {
    if (pressedLater.current && !onLater) paidButton.current?.focus()
    pressedLater.current = false
  }, [tenant.id, onLater])

  return (
    <div>
      <div className="bg-late text-on-color flex flex-col gap-3.5 p-4">
        <div aria-live="polite" aria-atomic className="flex flex-col gap-3.5">
          {/* a big amount drops under the name before it breaks a word */}
          <div className="flex flex-wrap items-start gap-x-3">
            <div className="max-w-full flex-1 basis-32 wrap-break-word">
              <p className="type-title-sm">{tenant.name}</p>
              <p className="type-caption">
                {tenant.unit}, {tenant.groupName}
              </p>
            </div>
            <p className="type-title-lg ml-auto whitespace-nowrap">
              {formatCents(tenant.owedCents)}
            </p>
          </div>
          {/* room for two lines, so the buttons stay put from one tenant to the next */}
          <p className="type-body min-h-11">{unpaidReason(tenant, today)}</p>
        </div>
        <div className={cn('grid gap-2', onLater && 'grid-cols-[188fr_130fr]')}>
          <Button
            ref={paidButton}
            variant="black"
            size="md"
            loading={opening}
            onClick={onPaid}
          >
            Paid
          </Button>
          {onLater && (
            <Button
              variant="white"
              size="md"
              onClick={() => {
                pressedLater.current = true
                onLater()
              }}
            >
              Later
            </Button>
          )}
        </div>
      </div>
      {behind > 0 && (
        <div aria-hidden className="border-control mx-1 border-t-6" />
      )}
      {behind > 1 && (
        <div aria-hidden className="border-subtle mx-2 border-t-6" />
      )}
    </div>
  )
}
