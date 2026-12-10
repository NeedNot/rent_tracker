import { X } from 'lucide-react'

type ClearDateButtonProps = {
  label: string
  onClear: () => void
}

export default function ClearDateButton({
  label,
  onClear,
}: ClearDateButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClear}
      className="focus-visible:outline-brand -mx-1 flex size-10 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 active:bg-black/5"
    >
      <X aria-hidden className="text-ink-muted size-5" />
    </button>
  )
}
