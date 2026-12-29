import MonthSummary from '../../features/groups/components/month-summary'
import Variant from '../variant'

const december = {
  month: '2026-12',
  rentCents: 3149000,
  collectedCents: 2649000,
  owedCents: 510000,
  lateFeeCents: 10000,
  unpaidCount: 5,
}

export default function MonthSummaryPreview() {
  return (
    <>
      <Variant name="Behind">
        <MonthSummary {...december} />
      </Variant>
      <Variant name="One tenant behind, no late fees">
        <MonthSummary
          {...december}
          collectedCents={3084000}
          owedCents={65000}
          lateFeeCents={0}
          unpaidCount={1}
        />
      </Variant>
      <Variant name="Everyone paid">
        <MonthSummary
          {...december}
          collectedCents={3149000}
          owedCents={0}
          lateFeeCents={0}
          unpaidCount={0}
        />
      </Variant>
      <Variant name="No rent yet">
        <MonthSummary
          month="2026-12"
          rentCents={0}
          collectedCents={0}
          owedCents={0}
          lateFeeCents={0}
          unpaidCount={0}
        />
      </Variant>
    </>
  )
}
