import { useState } from 'react'
import AddChargeSheet from '../../charges/components/add-charge-sheet'
import type { LateFeeAnswer } from '../../charges/types/late-fee-question'
import SetUpRentSheet from '../../leases/components/set-up-rent-sheet'
import type { SavedPayment } from '../../payments/api/use-payment-actions'
import PaymentSheet from '../../payments/components/payment-sheet'
import RecordPaymentSheet from '../../payments/components/record-payment-sheet'
import type { Outcome, Statement } from '../types/statement'
import type { StatementSheet } from '../types/statement-sheet'
import MonthSheet from './month-sheet'
import StatementBar from './statement-bar'

type StatementActionsProps = {
  statement: Statement
  openSheet: StatementSheet | null
  // null once it has closed
  onOpenSheet: (sheet: StatementSheet | null) => void
  // what the bar asks about late fees
  asks?: LateFeeAnswer['kind'][]
}

// Everything that changes one tenant's ledger, for each screen that shows it: the sheet
// that is open, and after that the bar that says what it did.
export default function StatementActions({
  statement,
  openSheet,
  onOpenSheet,
  asks = ['add', 'remove'],
}: StatementActionsProps) {
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const sheet = {
    statement,
    onClosed: (result?: Outcome) => {
      onOpenSheet(null)
      if (result) setOutcome(result)
    },
  }

  const renderSheet = () => {
    switch (openSheet?.name) {
      case 'setUpRent':
        return (
          <SetUpRentSheet
            tenant={statement.tenant}
            onClosed={() => onOpenSheet(null)}
          />
        )
      case 'recordPayment': {
        const { daysLeft } = openSheet
        // one can follow another
        return (
          <RecordPaymentSheet
            key={daysLeft?.lastDay}
            daysLeft={daysLeft}
            {...sheet}
          />
        )
      }
      case 'addCharge': {
        const { daysNotCovered } = openSheet
        return (
          <AddChargeSheet
            key={daysNotCovered?.firstDay}
            daysNotCovered={daysNotCovered}
            {...sheet}
          />
        )
      }
      case 'month':
        return (
          <MonthSheet
            month={openSheet.month}
            statement={statement}
            onClosed={(next) => onOpenSheet(next ?? null)}
          />
        )
      case 'payment': {
        const payment = statement.rows.find((row) => row.id === openSheet.id)
        return (
          payment && (
            <PaymentSheet payment={payment as SavedPayment} {...sheet} />
          )
        )
      }
    }
  }

  return (
    <>
      <StatementBar
        statement={statement}
        outcome={outcome}
        onOutcome={setOutcome}
        asks={asks}
      />
      {renderSheet()}
    </>
  )
}
