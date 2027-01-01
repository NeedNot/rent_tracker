import { useState } from 'react'
import { Drawer } from '@base-ui/react/drawer'
import Button from '../../../components/ui/button'
import ChipGroup from '../../../components/ui/chip-group'
import RowList from '../../../components/ui/row-list'
import SumRow from '../../../components/ui/sum-row'
import { formatCents } from '../../../utils/currency'
import { cancelReasons, type CancelReason } from '../types/cancel-reason'

type CancelPaymentFormProps = {
  word: 'payment' | 'credit'
  // what is owed now, and once the payment doesn't count
  balanceCents: number
  balanceAfterCents: number
  saving: boolean
  onCancel: (reason: CancelReason) => void
  onKeep: () => void
}

const balanceRow = (when: string, cents: number) => ({
  label: `${cents < 0 ? 'Credit' : 'Owed'} ${when}`,
  amount: formatCents(Math.abs(cents)),
})

export default function CancelPaymentForm({
  word,
  balanceCents,
  balanceAfterCents,
  saving,
  onCancel,
  onKeep,
}: CancelPaymentFormProps) {
  const [reason, setReason] = useState<CancelReason>('loggedTwice')

  return (
    <>
      {/* read out together with the title */}
      <Drawer.Description>
        It stays on the ledger, crossed out, and you can restore it any time.
      </Drawer.Description>
      <div className="flex flex-col gap-2.5">
        <p aria-hidden className="type-caption text-secondary">
          Why?
        </p>
        <ChipGroup
          label="Why?"
          options={[...cancelReasons]}
          value={reason}
          onValueChange={setReason}
        />
      </div>
      <RowList ruled>
        <SumRow render={<li />} {...balanceRow('now', balanceCents)} />
        <SumRow
          render={<li />}
          {...balanceRow('after', balanceAfterCents)}
          tone={balanceAfterCents > 0 ? 'late' : 'plain'}
        />
      </RowList>
      <div className="flex flex-col gap-2.5">
        <Button
          variant="danger"
          loading={saving}
          onClick={() => onCancel(reason)}
        >
          Cancel {word}
        </Button>
        <Button variant="outline" disabled={saving} onClick={onKeep}>
          Keep it
        </Button>
      </div>
    </>
  )
}
