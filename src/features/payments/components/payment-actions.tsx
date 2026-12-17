import { Ban, Pencil, RotateCcw, Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { Payment } from '../../../../worker/api/schemas/payments'
import Button from '../../../components/ui/button'
import { useUpdatePayment } from '../api/update-payment'

type VoidStatus = Exclude<Payment['status'], 'active'>

const confirmations = {
  bounced: {
    prompt:
      'Mark this payment as bounced? It stays in the ledger but no longer counts toward the balance.',
    label: 'Mark bounced',
    pendingLabel: 'Marking…',
  },
  cancelled: {
    prompt:
      'Cancel this payment? It stays in the ledger crossed out and no longer counts toward the balance.',
    label: 'Cancel payment',
    pendingLabel: 'Cancelling…',
  },
} satisfies Record<VoidStatus, unknown>

type PaymentActionsProps = {
  tenantId: string
  paymentId: string
  status: Payment['status']
}

export default function PaymentActions({
  tenantId,
  paymentId,
  status,
}: PaymentActionsProps) {
  const updatePayment = useUpdatePayment(tenantId)
  const [confirming, setConfirming] = useState<VoidStatus | null>(null)

  const setStatus = (next: Payment['status']) =>
    updatePayment.mutate(
      { id: paymentId, status: next },
      { onSuccess: () => setConfirming(null) },
    )

  if (confirming) {
    const { prompt, label, pendingLabel } = confirmations[confirming]
    return (
      <div className="rounded-card bg-danger-soft flex flex-col gap-3 p-4">
        <p role={updatePayment.isError ? 'alert' : undefined}>
          {updatePayment.isError
            ? "Couldn't update the payment. Try again."
            : prompt}
        </p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => {
              setConfirming(null)
              updatePayment.reset()
            }}
          >
            Keep
          </Button>
          <Button
            variant="danger"
            className="flex-1"
            disabled={updatePayment.isPending}
            onClick={() => setStatus(confirming)}
          >
            {updatePayment.isPending ? pendingLabel : label}
          </Button>
        </div>
      </div>
    )
  }

  const isActive = status === 'active'

  return (
    <div className="flex flex-col gap-2">
      {/* edit opens its own sheet from sheets.ts once that sheet exists */}
      <div className="flex gap-2">
        <Button variant="outline" className="flex-1" disabled>
          <Pencil aria-hidden />
          Edit
        </Button>
        {isActive ? (
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => setConfirming('bounced')}
          >
            <Ban aria-hidden />
            Mark bounced
          </Button>
        ) : (
          <Button
            variant="outline"
            className="flex-1"
            disabled={updatePayment.isPending}
            onClick={() => setStatus('active')}
          >
            <RotateCcw aria-hidden />
            {updatePayment.isPending ? 'Restoring…' : 'Restore'}
          </Button>
        )}
      </div>
      {!isActive && updatePayment.isError && (
        <p role="alert" className="text-danger text-center text-[13px]">
          Couldn't restore the payment. Try again.
        </p>
      )}
      {isActive && (
        <Button
          variant="dangerGhost"
          onClick={() => setConfirming('cancelled')}
        >
          <Trash2 aria-hidden />
          Cancel payment
        </Button>
      )}
    </div>
  )
}
