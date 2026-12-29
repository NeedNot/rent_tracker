import type { ReactNode } from 'react'

type NothingFoundProps = {
  title: string
  children?: ReactNode
  action?: ReactNode
}

export default function NothingFound({
  title,
  children,
  action,
}: NothingFoundProps) {
  return (
    <div role="status" className="flex flex-col gap-1 wrap-break-word">
      <p className="type-body-strong">{title}</p>
      {children && <p className="type-body text-secondary">{children}</p>}
      {action}
    </div>
  )
}
