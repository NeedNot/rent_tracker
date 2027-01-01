import Button from '../../../components/ui/button'
import RowList from '../../../components/ui/row-list'
import Sheet from '../../../components/ui/sheet'
import Status from '../../../components/ui/status'
import SumRow from '../../../components/ui/sum-row'
import { useActionSheet } from '../../../hooks/use-action-sheet'
import { formatCents } from '../../../utils/currency'
import { formatMonthYear } from '../../../utils/date'
import { monthStatement } from '../types/month-statement'
import type { Statement } from '../types/statement'
import type { StatementSheet } from '../types/statement-sheet'

type MonthSheetProps = {
  // "2026-12"
  month: string
  statement: Statement
  // once it has slid away, with the sheet to open next
  onClosed: (next?: StatementSheet) => void
}

// what was charged and paid for one month's rent
export default function MonthSheet({
  month,
  statement,
  onClosed,
}: MonthSheetProps) {
  const { sheet, close } = useActionSheet<StatementSheet>(false, onClosed)
  const { name, unit } = statement.tenant
  const details = monthStatement(statement, month)
  if (!details) return null
  const { status, statusText, lines, total, canPay } = details

  return (
    <Sheet
      title={formatMonthYear(month)}
      description={`${name}, ${unit}`}
      {...sheet}
    >
      <Status status={status}>{statusText}</Status>
      <RowList ruled>
        {lines.map(({ id, label, note, amountCents }) => (
          <SumRow
            key={id}
            render={<li />}
            label={label}
            note={note}
            amount={formatCents(amountCents)}
            tone={amountCents < 0 ? 'in' : 'plain'}
          />
        ))}
        <SumRow
          render={<li />}
          tone="total"
          label={total.label}
          amount={formatCents(total.amountCents)}
        />
      </RowList>
      {canPay && (
        <Button onClick={() => close({ name: 'recordPayment' })}>
          Record payment
        </Button>
      )}
    </Sheet>
  )
}
