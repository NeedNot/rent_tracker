import type { ReactNode } from 'react'
import { ArrowLeftIcon } from '@phosphor-icons/react'
import ButtonLink from './button-link'

type AppBarProps = {
  backTo: string
  children?: ReactNode
}

export default function AppBar({ backTo, children }: AppBarProps) {
  return (
    <header className="flex items-center justify-between px-1.5 pt-3">
      <ButtonLink to={backTo} variant="icon" aria-label="Back">
        <ArrowLeftIcon weight="bold" />
      </ButtonLink>
      <div className="flex gap-1">{children}</div>
    </header>
  )
}
