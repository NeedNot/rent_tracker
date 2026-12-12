import type { ReactNode } from 'react'
import Card from './card'
import SectionHeading from './section-heading'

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
      <div className="flex items-baseline justify-between">
        <SectionHeading id={id}>{title}</SectionHeading>
        {hint && (
          <span className="text-ink-muted px-1 text-[13px]">{hint}</span>
        )}
      </div>
      <Card>{children}</Card>
    </section>
  )
}
