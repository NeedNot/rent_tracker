import Headline from '../../../components/ui/headline'
import { formatCents } from '../../../utils/currency'
import { formatMonth } from '../../../utils/date'
import { formatCount } from '../../../utils/format-count'
import CollectedBar from './collected-bar'

type MonthSummaryProps = {
  month: string
  rentCents: number
  collectedCents: number
  owedCents: number
  lateFeeCents: number
  unpaidCount: number
}

export default function MonthSummary({
  month,
  rentCents,
  collectedCents,
  owedCents,
  lateFeeCents,
  unpaidCount,
}: MonthSummaryProps) {
  const isEmpty = rentCents === 0 && collectedCents === 0 && owedCents === 0

  return (
    <section className="flex flex-col gap-4.5">
      <Headline amount={formatCents(collectedCents)}>
        {owedCents > 0 ? (
          <>
            collected of {formatCents(rentCents)} rent.{' '}
            <strong className="type-body-lg-strong text-late">
              {formatCents(owedCents)} is owed
            </strong>{' '}
            by {formatCount(unpaidCount, 'tenant')}
            {lateFeeCents > 0 &&
              `, including ${formatCents(lateFeeCents)} in late fees`}
            .
          </>
        ) : isEmpty ? (
          `collected. No rent is due in ${formatMonth(month)}.`
        ) : (
          `collected. Every tenant has paid ${formatMonth(month)} rent.`
        )}
      </Headline>
      {!isEmpty && (
        <CollectedBar collectedCents={collectedCents} owedCents={owedCents} />
      )}
    </section>
  )
}
