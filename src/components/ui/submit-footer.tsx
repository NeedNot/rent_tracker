import type { ReactNode } from 'react'
import Button from './button'

type SubmitFooterProps = {
  label: string
  pendingLabel: string
  hint: ReactNode
  error?: string
  pending: boolean
  disabled?: boolean
}

export default function SubmitFooter({
  label,
  pendingLabel,
  hint,
  error,
  pending,
  disabled = false,
}: SubmitFooterProps) {
  return (
    <div className="flex flex-col gap-3">
      {error ? (
        <p role="alert" className="text-danger text-center text-[13px]">
          {error}
        </p>
      ) : (
        <p className="text-ink-muted text-center text-[13px]">{hint}</p>
      )}
      <Button type="submit" size="lg" disabled={pending || disabled}>
        {pending ? pendingLabel : label}
      </Button>
    </div>
  )
}
