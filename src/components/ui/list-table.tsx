import type { ReactNode } from 'react'
import AmountCell from './amount-cell'
import RowList from './row-list'
import TableHead from './table-head'

type ListTableProps = {
  title: string
  amounts: { label: string; width: string }[]
  // an li for each row, which says what its own amounts are: the head is
  // hidden from screen readers
  children: ReactNode
}

export default function ListTable({
  title,
  amounts,
  children,
}: ListTableProps) {
  return (
    <div>
      <div aria-hidden>
        <TableHead>
          <span className="min-w-0 flex-1">{title}</span>
          {amounts.map(({ label, width }) => (
            <AmountCell key={label} width={width}>
              {label}
            </AmountCell>
          ))}
        </TableHead>
      </div>
      <RowList>{children}</RowList>
    </div>
  )
}
