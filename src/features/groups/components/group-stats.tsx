import Stat from '../../../components/ui/stat'
import StatGrid from '../../../components/ui/stat-grid'
import { formatCents } from '../../../utils/currency'
import type { MonthTotals } from '../types/group-summary'

export default function GroupStats({
  collectedCents,
  owedCents,
  rentCents,
  lateFeeCents,
}: MonthTotals) {
  const lateFees = formatCents(lateFeeCents)

  return (
    <StatGrid>
      <Stat size="lg" label="Collected" value={formatCents(collectedCents)} />
      <Stat
        size="lg"
        label="Owed"
        value={formatCents(owedCents)}
        late={owedCents > 0}
      />
      <Stat label="Rent due" value={formatCents(rentCents)} />
      <Stat
        label="Late fees"
        value={lateFeeCents > 0 ? `${lateFees} due` : lateFees}
      />
    </StatGrid>
  )
}
