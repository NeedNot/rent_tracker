import { Link } from 'react-router'

type GroupHeaderProps = {
  name: string
}

export default function GroupHeader({ name }: GroupHeaderProps) {
  return (
    <header className="-mx-2 flex min-h-14 items-center gap-2">
      <Link
        to="/"
        aria-label="Back to groups"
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
      <h1 className="font-display min-w-0 flex-1 truncate text-2xl font-semibold">
        {name}
      </h1>
      <button
        type="button"
        aria-label="Group options"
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
