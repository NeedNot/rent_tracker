import type { ReactNode } from 'react'
import BigAmount from '../../../components/ui/big-amount'
import RowList from '../../../components/ui/row-list'
import SumRow from '../../../components/ui/sum-row'
import { formatCents } from '../../../utils/currency'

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
      <div>
        <h1 className="type-body-lg wrap-anywhere">
          <strong className="type-body-lg-strong">{name}</strong>, {unit} at{' '}
          {groupName}
        </h1>
        <div className="pt-2.5 pb-3.5">
          <BigAmount
            amount={formatCents(Math.abs(balanceCents))}
            late={late}
            suffix={balanceCents < 0 ? 'credit' : undefined}
          />
        </div>
        <p>{sentence}</p>
      </div>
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
