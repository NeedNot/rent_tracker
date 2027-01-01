import type { ReactNode } from 'react'
import RowList from '../../../components/ui/row-list'
import SumRow from '../../../components/ui/sum-row'
import { formatCents } from '../../../utils/currency'
import TenantAmount from './tenant-amount'

type TenantBalanceProps = {
  name: string
  unit: string
  groupName: string
  // negative is credit
  balanceCents: number
  late: boolean
  sentence: string
  // what the balance is made of
  lines: { label: string; amountCents: number }[]
  children: ReactNode
}

export default function TenantBalance({
  name,
  unit,
  groupName,
  balanceCents,
  late,
  sentence,
  lines,
  children,
}: TenantBalanceProps) {
  return (
    <div className="flex flex-col gap-4.5">
      <TenantAmount
        name={name}
        unit={unit}
        groupName={groupName}
        amount={formatCents(Math.abs(balanceCents))}
        late={late}
        suffix={balanceCents < 0 ? 'credit' : undefined}
        sentence={sentence}
      />
      {lines.length > 0 && (
        <RowList ruled>
          {lines.map(({ label, amountCents }, i) => (
            <SumRow
              key={i}
              render={<li />}
              label={label}
              amount={formatCents(amountCents)}
            />
          ))}
        </RowList>
      )}
      {children}
    </div>
  )
}
