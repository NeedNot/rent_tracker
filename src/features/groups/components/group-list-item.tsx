import { Check } from 'lucide-react'
import { Link } from 'react-router'
import { formatCents } from '../../../utils/currency'
import { formatCount } from '../../../utils/format-count'
import Item, {
  ItemContent,
  ItemDescription,
  ItemTitle,
} from '../../../components/ui/item'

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
      <Item
        render={<Link to={`/groups/${id}`} />}
        className="min-h-16 tabular-nums"
      >
        <ItemContent>
          <ItemTitle>{name}</ItemTitle>
          <ItemDescription className="flex items-center gap-1.5">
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
          </ItemDescription>
        </ItemContent>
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
      </Item>
    </li>
  )
}
