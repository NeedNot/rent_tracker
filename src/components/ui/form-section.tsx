import type { ReactNode } from 'react'

type FormSectionProps = {
  id: string
  title: string
  hint?: string
  children: ReactNode
}

export const formRowClassName =
  'border-line-subtle border-t px-4 py-4 first:border-t-0'

export default function FormSection({
  id,
  title,
  hint,
  children,
}: FormSectionProps) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between px-1">
        <h3
          id={id}
          className="text-ink-muted text-xs font-semibold tracking-[0.8px] uppercase"
        >
          {title}
        </h3>
        {hint && <span className="text-ink-muted text-[13px]">{hint}</span>}
      </div>
      <div className="rounded-card border-line bg-surface border">
        {children}
      </div>
    </section>
  )
}
