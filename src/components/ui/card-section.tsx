import type { LucideIcon } from 'lucide-react'
import { useId, type ReactNode } from 'react'

type CardSectionProps = {
  title: string
  actions?: ReactNode
  children: ReactNode
}

export const cardActionClassName =
  'text-brand focus-visible:outline-brand flex h-10 items-center rounded-full px-3 text-sm font-semibold focus-visible:outline-2 active:bg-black/5'

export default function CardSection({
  title,
  actions,
  children,
}: CardSectionProps) {
  const titleId = useId()

  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-2">
      <div className="flex items-center gap-1 px-1">
        <h2
          id={titleId}
          className="text-ink-muted mr-auto text-xs font-semibold tracking-[0.8px] uppercase"
        >
          {title}
        </h2>
        {actions && <div className="-my-2 -mr-2 flex">{actions}</div>}
      </div>
      {children}
    </section>
  )
}

type CardActionButtonProps = {
  icon: LucideIcon
  label: string
  ariaLabel: string
  onClick: () => void
}

export function CardActionButton({
  icon: Icon,
  label,
  ariaLabel,
  onClick,
}: CardActionButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={`${cardActionClassName} gap-1.5`}
    >
      <Icon aria-hidden className="size-4" strokeWidth={2.2} />
      {label}
    </button>
  )
}
