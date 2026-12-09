import { Link } from 'react-router'
import { formatCents } from '../../../utils/currency'
import { formatCount } from '../../../utils/format-count'

type GroupListItemProps = {
  id: string
  name: string
  tenantCount: number
  lateCount: number
  outstandingCents: number
}

export default function GroupListItem({
  id,
  name,
  tenantCount,
  lateCount,
  outstandingCents,
}: GroupListItemProps) {
  return (
    <li>
      <Link
        to={`/groups/${id}`}
        className="flex min-h-16 items-center gap-3 px-4 py-3 tabular-nums"
      >
        <div className="flex min-w-0 flex-1 flex-col gap-0.75">
          <span className="truncate font-semibold">{name}</span>
          <span className="text-ink-muted flex items-center gap-1.5 text-[13px]">
            {formatCount(tenantCount, 'tenant')}
            {lateCount > 0 && (
              <>
                <span aria-hidden>·</span>
                <span className="text-danger inline-flex items-center gap-1.25 font-semibold">
                  <span
                    aria-hidden
                    className="bg-danger size-1.75 rounded-full"
                  />
                  {lateCount} late
                </span>
              </>
            )}
          </span>
        </div>
        {outstandingCents > 0 ? (
          <span className="font-display text-lg font-semibold">
            {formatCents(outstandingCents)}
          </span>
        ) : (
          <span className="text-success flex shrink-0 items-center gap-1.5 text-sm font-semibold">
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              className="size-4.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
            Paid up
          </span>
        )}
      </Link>
    </li>
  )
}
