import type { ReactNode } from 'react'

type PageMessageProps = {
  icon: ReactNode
  title: string
  children: ReactNode
  actions?: ReactNode
}

export default function PageMessage({
  icon,
  title,
  children,
  actions,
}: PageMessageProps) {
  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col gap-3.5 wrap-break-word">
        <div aria-hidden className="*:size-10">
          {icon}
        </div>
        <h1 className="type-title-lg">{title}</h1>
        <p className="type-body-lg">{children}</p>
      </div>
      {actions && <div className="flex flex-col gap-2.5">{actions}</div>}
    </div>
  )
}
