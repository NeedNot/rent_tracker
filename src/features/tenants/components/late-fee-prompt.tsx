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
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="mt-0.5 size-5 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7.5v5.5M12 16.5v.01" />
        </svg>
        <p>
          <strong className="font-semibold">{month} rent is late.</strong> Add{' '}
          {isGroupFee ? "the group's" : 'a'} {formatCents(feeCents)} late fee?
        </p>
      </div>
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onDismiss}
          className="h-11 rounded-full px-4 font-semibold active:bg-black/5"
        >
          Dismiss
        </button>
        <button
          type="button"
          onClick={onAddFee}
          className="bg-danger focus-visible:outline-danger h-11 rounded-full px-5 font-semibold text-white transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.98]"
        >
          Add fee
        </button>
      </div>
    </section>
  )
}
