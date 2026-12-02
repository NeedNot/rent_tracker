type ArchivedGroupsLinkProps = {
  count: number
}

export default function ArchivedGroupsLink({ count }: ArchivedGroupsLinkProps) {
  return (
    <button
      type="button"
      className="text-ink-muted flex min-h-12 w-full items-center gap-2.5 pr-3 pl-4 text-sm font-medium"
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="size-4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="4" width="18" height="5" rx="1" />
        <path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4" />
      </svg>
      <span className="flex-1 text-left">Archived groups ({count})</span>
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="size-4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M9 6l6 6-6 6" />
      </svg>
    </button>
  )
}
