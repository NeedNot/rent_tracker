import { ArrowLeft, EllipsisVertical } from 'lucide-react'
import { Link } from 'react-router'
import Button from './button'

type AppBarProps = {
  title: string
  subtitle?: string
  backTo: string
  backLabel: string
  menuLabel: string
}

export default function AppBar({
  title,
  subtitle,
  backTo,
  backLabel,
  menuLabel,
}: AppBarProps) {
  return (
    <header className="-mx-2 flex min-h-14 items-center gap-2">
      <Button
        variant="ghost"
        size="icon-lg"
        render={<Link to={backTo} />}
        aria-label={backLabel}
      >
        <ArrowLeft aria-hidden className="size-6" strokeWidth={2.2} />
      </Button>
      <div className="flex min-w-0 flex-1 flex-col">
        <h1 className="font-display truncate text-2xl leading-tight font-semibold">
          {title}
        </h1>
        {subtitle && (
          <span className="text-ink-muted truncate text-[13px]">
            {subtitle}
          </span>
        )}
      </div>
      <Button variant="ghost" size="icon-lg" aria-label={menuLabel}>
        <EllipsisVertical aria-hidden className="size-6" strokeWidth={2.4} />
      </Button>
    </header>
  )
}
