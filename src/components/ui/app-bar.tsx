import { ArrowLeft, EllipsisVertical } from 'lucide-react'
import { Link } from 'react-router'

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
      <Link
        to={backTo}
        aria-label={backLabel}
        className="flex size-11 shrink-0 items-center justify-center rounded-full active:bg-black/5"
      >
        <ArrowLeft aria-hidden className="size-6" strokeWidth={2.2} />
      </Link>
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
      <button
        type="button"
        aria-label={menuLabel}
        className="flex size-11 shrink-0 items-center justify-center rounded-full active:bg-black/5"
      >
        <EllipsisVertical aria-hidden className="size-6" strokeWidth={2.4} />
      </button>
    </header>
  )
}
