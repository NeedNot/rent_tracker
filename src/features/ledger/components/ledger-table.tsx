import type { ReactNode } from 'react'
import AmountCell from '../../../components/ui/amount-cell'
import RowList from '../../../components/ui/row-list'
import TableHead from '../../../components/ui/table-head'
import { cn } from '../../../lib/utils'
import { amountWidth, balanceWidth, dateWidth } from './ledger-columns'

type LedgerTableProps = {
  // an li for each LedgerRow
  children: ReactNode
}

export default function LedgerTable({ children }: LedgerTableProps) {
  return (
    <div>
      <div aria-hidden className="max-xs:hidden">
        <TableHead>
          <span className={cn('shrink-0', dateWidth)}>Date</span>
          <span className="min-w-0 flex-1">Entry</span>
          <AmountCell width={amountWidth}>Amount</AmountCell>
          <AmountCell width={balanceWidth}>Balance</AmountCell>
        </TableHead>
      </div>
      <RowList className="border-strong max-xs:border-t-2">{children}</RowList>
    </div>
  )
}
