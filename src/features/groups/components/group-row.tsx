import { Link } from 'react-router'
import Row from '../../../components/ui/row'
import { cn } from '../../../lib/utils'
import { formatCents } from '../../../utils/currency'
import { formatCount } from '../../../utils/format-count'

// shared with the table head. The padding keeps an amount that outgrows its
// column from touching the one before it.
export const collectedColumn = 'min-w-20.5 pl-2 text-right whitespace-nowrap'
export const owedColumn = 'min-w-19.5 pl-2 text-right whitespace-nowrap'

export type GroupRowProps = {
  id: string
  name: string
  unitCount: number
  vacantCount: number
  collectedCents: number
  owedCents: number
}

export default function GroupRow({
  id,
  name,
  unitCount,
  vacantCount,
  collectedCents,
  owedCents,
}: GroupRowProps) {
  const units = [
    formatCount(unitCount, 'unit'),
    vacantCount > 0 && `${vacantCount} vacant`,
  ]
    .filter(Boolean)
    .join(', ')
  const collected = formatCents(collectedCents)
  const owed = formatCents(owedCents)

  return (
    <Row
      pressable
      render={<Link to={`/groups/${id}`} />}
      className="min-h-16.5 py-2.5"
    >
      {/* the columns mean nothing read in order, so a screen reader gets a sentence */}
      <span className="sr-only">
        {`${name}, ${units}, ${collected} collected, ${owed} owed`}
      </span>
      <span aria-hidden className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex items-baseline">
          <span className="type-body-strong min-w-0 flex-1 wrap-anywhere">
            {name}
          </span>
          <span className={collectedColumn}>{collected}</span>
          <span
            className={cn(
              'type-body-strong',
              owedColumn,
              owedCents > 0 && 'text-late',
            )}
          >
            {owed}
          </span>
        </span>
        <span className="type-caption text-secondary">{units}</span>
      </span>
    </Row>
  )
}
