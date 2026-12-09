import { Check } from 'lucide-react'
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
            <Check aria-hidden className="size-4.5" strokeWidth={2.4} />
            Paid up
          </span>
        )}
      </Link>
    </li>
  )
}
