import type { LucideIcon } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import SectionHeading from './section-heading'

type CardSectionProps = {
  id?: string
  title: string
  hint?: string
  actions?: ReactNode
  // 3 inside a sheet, whose title is the h2
  level?: 2 | 3
  children: ReactNode
}

export const cardActionClassName =
  'text-brand focus-visible:outline-brand flex h-10 items-center rounded-full px-3 text-sm font-semibold focus-visible:outline-2 active:bg-black/5'

export default function CardSection({
  id,
  title,
  hint,
  actions,
  level = 2,
  children,
}: CardSectionProps) {
  const generatedId = useId()
  const titleId = id ?? generatedId

  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-2">
      <div className="flex items-center gap-1 px-1">
        <SectionHeading
          id={titleId}
          as={level === 3 ? 'h3' : 'h2'}
          className="mr-auto"
        >
          {title}
        </SectionHeading>
        {hint && <span className="text-ink-muted text-[13px]">{hint}</span>}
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
