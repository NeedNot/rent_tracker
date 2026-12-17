import { CircleAlert } from 'lucide-react'
import Button from '../../../components/ui/button'
import { formatCents } from '../../../utils/currency'

type LateFeePromptProps = {
  month: string
  feeCents: number
  isGroupFee: boolean
  onDismiss?: () => void
  onAddFee?: () => void
}

export default function LateFeePrompt({
  month,
  feeCents,
  isGroupFee,
  onDismiss,
  onAddFee,
}: LateFeePromptProps) {
  return (
    <section
      aria-label="Late fee"
      className="rounded-card bg-danger-soft border-danger/15 text-danger flex flex-col gap-3 border p-4"
    >
      <div className="flex gap-2.5">
        <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
        <p>
          <strong className="font-semibold">{month} rent is late.</strong> Add{' '}
          {isGroupFee ? "the group's" : 'a'} {formatCents(feeCents)} late fee?
        </p>
      </div>
      <div className="flex items-center justify-end gap-2">
        <Button variant="ghost" size="sm" onClick={onDismiss} className="px-4">
          Dismiss
        </Button>
        <Button variant="danger" size="sm" onClick={onAddFee}>
          Add fee
        </Button>
      </div>
    </section>
  )
}
