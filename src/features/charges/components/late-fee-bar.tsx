import { useEffect, useRef, useState } from 'react'
import type { TenantRules } from '../../../../worker/db/schema'
import BottomBar from '../../../components/ui/bottom-bar'
import Button from '../../../components/ui/button'
import { formatCents } from '../../../utils/currency'
import { formatMonth } from '../../../utils/date'
import type { RentMonth } from '../../ledger/types/rent-month'
import { useCreateCharge } from '../api/create-charge'
import { useDeleteCharge } from '../api/delete-charge'
import { useDismissLateFee } from '../api/late-fee-dismissals'
import { lateFeeToSuggest } from '../types/late-fee-suggestion'

const ANSWER_SHOWS_FOR = 10_000

type Answer = {
  month: string
  amountCents: number
  // null when it was turned down
  chargeId: string | null
}

type LateFeeBarProps = {
  tenantId: string
  rentMonths: RentMonth[]
  rules: TenantRules
  dismissedMonths: string[]
  today: string
}

// asks about a late month's fee, then says what happened and offers to undo it
export default function LateFeeBar({
  tenantId,
  rentMonths,
  rules,
  dismissedMonths,
  today,
}: LateFeeBarProps) {
  const [answer, setAnswer] = useState<Answer | null>(null)
  const createCharge = useCreateCharge(tenantId)
  const deleteCharge = useDeleteCharge(tenantId)
  const dismiss = useDismissLateFee(tenantId)
  const undoButton = useRef<HTMLButtonElement>(null)
  const suggestion = lateFeeToSuggest(rentMonths, rules, dismissedMonths, today)

  useEffect(() => {
    if (!answer) return
    // the button that was pressed is gone
    undoButton.current?.focus()
    const timer = setTimeout(() => setAnswer(null), ANSWER_SHOWS_FOR)
    return () => clearTimeout(timer)
  }, [answer])

  if (!answer && !suggestion) return null

  const add = () => {
    if (!suggestion) return
    const { month, amountCents } = suggestion
    createCharge.mutate(
      {
        tenantId,
        type: 'lateFee',
        amountCents,
        chargedOn: today,
        forMonth: month,
      },
      {
        onSuccess: ({ id }) => setAnswer({ month, amountCents, chargeId: id }),
      },
    )
  }

  const turnDown = () => {
    if (!suggestion) return
    const { month, amountCents } = suggestion
    createCharge.reset()
    dismiss.mutate(
      { month, dismissed: true },
      { onSuccess: () => setAnswer({ month, amountCents, chargeId: null }) },
    )
  }

  const undo = ({ month, chargeId }: Answer) => {
    const onSuccess = () => setAnswer(null)
    if (chargeId) deleteCharge.mutate(chargeId, { onSuccess })
    else dismiss.mutate({ month, dismissed: false }, { onSuccess })
  }

  const answerText = ({ month, amountCents, chargeId }: Answer) => {
    if (deleteCharge.isError) return 'The late fee is still there.'
    return chargeId
      ? `${formatCents(amountCents)} late fee added for ${formatMonth(month)}.`
      : 'Not now, then. Add charge still has it.'
  }

  return (
    <>
      {/* the bar is taller than the tab bar it covers */}
      <div aria-hidden className="h-16" />
      {answer ? (
        <BottomBar
          text={answerText(answer)}
          action={
            <Button
              ref={undoButton}
              variant="link-inverse"
              loading={deleteCharge.isPending || dismiss.isPending}
              onClick={() => undo(answer)}
            >
              {deleteCharge.isError ? 'Try again' : 'Undo'}
            </Button>
          }
        />
      ) : (
        <BottomBar
          text={
            createCharge.isError
              ? 'The late fee wasn’t added.'
              : suggestion!.question
          }
          actions={
            <>
              <Button
                variant="white"
                size="md"
                loading={createCharge.isPending}
                onClick={add}
              >
                {createCharge.isError ? 'Try again' : 'Add late fee'}
              </Button>
              <Button variant="outline-inverse" size="md" onClick={turnDown}>
                Not now
              </Button>
            </>
          }
        />
      )}
    </>
  )
}
