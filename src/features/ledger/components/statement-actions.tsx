import { useState } from 'react'
import AddChargeSheet from '../../charges/components/add-charge-sheet'
import type { SavedPayment } from '../../payments/api/use-payment-actions'
import PaymentSheet from '../../payments/components/payment-sheet'
import RecordPaymentSheet from '../../payments/components/record-payment-sheet'
import type { Outcome, Statement } from '../types/statement'
import type { StatementSheet } from '../types/statement-sheet'
import StatementBar from './statement-bar'

type StatementActionsProps = {
  statement: Statement
  openSheet: StatementSheet | null
  onCloseSheet: () => void
  // off on a screen that isn't about this tenant
  asksLateFee?: boolean
}

// Everything that changes one tenant's ledger, for each screen that shows it: the sheet
// that is open, and after that the bar that says what it did.
export default function StatementActions({
  statement,
  openSheet,
  onCloseSheet,
  asksLateFee = true,
}: StatementActionsProps) {
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const sheet = {
    statement,
    onClosed: (result?: Outcome) => {
      onCloseSheet()
      if (result) setOutcome(result)
    },
  }
  const payment =
    openSheet?.name === 'payment'
      ? statement.rows.find((row) => row.id === openSheet.id)
      : undefined

  return (
    <>
      <StatementBar
        statement={statement}
        outcome={outcome}
        onOutcome={setOutcome}
        asksLateFee={asksLateFee}
      />
      {openSheet?.name === 'recordPayment' && <RecordPaymentSheet {...sheet} />}
      {openSheet?.name === 'addCharge' && <AddChargeSheet {...sheet} />}
      {payment && <PaymentSheet payment={payment as SavedPayment} {...sheet} />}
    </>
  )
}
