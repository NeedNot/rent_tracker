import { useEffect, useRef } from 'react'
import BottomBar from '../../../components/ui/bottom-bar'
import Button from '../../../components/ui/button'
import { useLateFeeQuestion } from '../../charges/api/use-late-fee-question'
import type { LateFeeAnswer } from '../../charges/types/late-fee-question'
import { useLedgerSave } from '../api/use-ledger-save'
import type { Outcome, Statement } from '../types/statement'

const OUTCOME_SHOWS_FOR = 10_000

type StatementBarProps = {
  statement: Statement
  outcome: Outcome | null
  onOutcome: (outcome: Outcome | null) => void
  // what it asks about late fees
  asks: LateFeeAnswer['kind'][]
}

// The bar at the bottom of the screens about one tenant. It says what was just done and
// can undo it. The rest of the time it asks about a late fee, when there is something to ask.
export default function StatementBar({
  statement,
  outcome,
  onOutcome,
  asks,
}: StatementBarProps) {
  const undoButton = useRef<HTMLButtonElement>(null)
  const undo = useLedgerSave(statement.tenant.id, {
    mutationFn: ({ undo }: Outcome) => undo(),
    failure: {
      title: 'This wasn’t undone',
      reassurance: 'Nothing changed on the statement.',
    },
    canRetry: true,
  })
  const question = useLateFeeQuestion(statement, onOutcome)
  const lateFee =
    question && asks.includes(question.kind) ? question : undefined

  useEffect(() => {
    if (!outcome) return
    // the button that was pressed in this bar is gone
    if (document.activeElement === document.body) undoButton.current?.focus()
    const timer = setTimeout(() => onOutcome(null), OUTCOME_SHOWS_FOR)
    return () => clearTimeout(timer)
  }, [outcome, onOutcome])

  if (!outcome && !lateFee) return null

  return (
    <>
      {/* the bar is taller than the tab bar it covers */}
      <div aria-hidden className="h-16" />
      {outcome ? (
        <BottomBar
          text={outcome.text}
          action={
            <Button
              ref={undoButton}
              variant="link-inverse"
              loading={undo.isPending}
              onClick={() =>
                undo.mutate(outcome, { onSuccess: () => onOutcome(null) })
              }
            >
              Undo
            </Button>
          }
        />
      ) : (
        lateFee && (
          <BottomBar
            text={lateFee.text}
            actions={
              <>
                <Button
                  variant="white"
                  size="md"
                  loading={lateFee.saving}
                  onClick={lateFee.yes}
                >
                  {lateFee.yesLabel}
                </Button>
                <Button
                  variant="outline-inverse"
                  size="md"
                  disabled={lateFee.saving}
                  onClick={lateFee.no}
                >
                  {lateFee.noLabel}
                </Button>
              </>
            }
          />
        )
      )}
    </>
  )
}
