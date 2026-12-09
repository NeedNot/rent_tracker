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
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="size-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M19 12H5M11 18l-6-6 6-6" />
        </svg>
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
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="size-6"
          fill="currentColor"
        >
          <circle cx="12" cy="5" r="1.8" />
          <circle cx="12" cy="12" r="1.8" />
          <circle cx="12" cy="19" r="1.8" />
        </svg>
      </button>
    </header>
  )
}
