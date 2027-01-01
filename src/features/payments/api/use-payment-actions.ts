import type { LedgerEntry } from '../../ledger/types/ledger-entry'
import type { Outcome, Statement } from '../../ledger/types/statement'
import { useActionSheet } from '../../../hooks/use-action-sheet'
import { balanceNow } from '../../tenants/types/balance-words'
import type { CancelReason } from '../types/cancel-reason'
import {
  savedPaymentDraft,
  toNewPayment,
  type NewPayment,
} from '../types/payment-draft'
import { paymentWord } from '../types/payment-method'
import {
  cancelPayment,
  editPayment,
  restorePayment,
  useCancelPayment,
  useEditPayment,
  useRestorePayment,
} from './update-payment'

export type SavedPayment = LedgerEntry & { id: string }

// What can be done with a payment in its sheet. When it is done the sheet closes, and
// reports what happened and how to undo that.
export const usePaymentActions = (
  payment: SavedPayment,
  // as they were before
  { tenant, balanceCents }: Statement,
  onClosed: (outcome?: Outcome) => void,
) => {
  const { id, amountCents } = payment
  const word = paymentWord(payment.method) === 'credit' ? 'Credit' : 'Payment'
  const editing = useEditPayment(tenant.id, id)
  const cancelling = useCancelPayment(tenant.id, id)
  const restoring = useRestorePayment(tenant.id, id)

  const saving =
    editing.isPending || cancelling.isPending || restoring.isPending
  const { sheet, close } = useActionSheet(saving, onClosed)

  const done = (what: string, newCents: number, undo: Outcome['undo']) => () =>
    close({ text: `${what} ${balanceNow(tenant.name, newCents)}`, undo })

  return {
    sheet,
    close,
    saving,
    edit: (changed: NewPayment) => {
      const old = toNewPayment(savedPaymentDraft(payment))!
      const newCents = balanceCents + amountCents - changed.amountCents
      editing.mutate(changed, {
        onSuccess: done('Changes saved.', newCents, () => editPayment(id, old)),
      })
    },
    cancel: (reason: CancelReason) =>
      cancelling.mutate(reason, {
        onSuccess: done(`${word} cancelled.`, balanceCents + amountCents, () =>
          restorePayment(id),
        ),
      }),
    restore: (oldReason: CancelReason) =>
      restoring.mutate(undefined, {
        onSuccess: done(`${word} restored.`, balanceCents - amountCents, () =>
          cancelPayment(id, oldReason),
        ),
      }),
  }
}
