import { Link } from 'react-router'
import AmountCell from '../../../components/ui/amount-cell'
import Row from '../../../components/ui/row'
import { cn } from '../../../lib/utils'
import { formatCents } from '../../../utils/currency'
import { formatCount } from '../../../utils/format-count'

// shared with the table head
export const collectedWidth = 'min-w-20.5'
export const owedWidth = 'min-w-19.5'

export type GroupRowProps = {
  id: string
  name: string
  unitCount: number
  collectedCents: number
  owedCents: number
}

export default function GroupRow({
  id,
  name,
  unitCount,
  collectedCents,
  owedCents,
}: GroupRowProps) {
  const units = formatCount(unitCount, 'unit')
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
          <AmountCell width={collectedWidth}>{collected}</AmountCell>
          <AmountCell
            width={owedWidth}
            className={cn('type-body-strong', owedCents > 0 && 'text-late')}
          >
            {owed}
          </AmountCell>
        </span>
        <span className="type-caption text-secondary">{units}</span>
      </span>
    </Row>
  )
}
