import { formatCents } from '../../../utils/currency'
import { formatMonthName } from '../../../utils/date'
import type { Outcome, Statement } from '../../ledger/types/statement'
import { lateFeeQuestion, type LateFeeAnswer } from '../types/late-fee-question'
import { createCharge, useCreateCharge } from './create-charge'
import { deleteCharge, useDeleteLateFee } from './delete-charge'
import { forgetLateFeeAnswer, useSaveLateFeeAnswer } from './late-fee-answers'

// Whether to add a late fee, or to remove one that turned out not to apply, with what
// each answer does. Undefined when there is nothing to ask.
export const useLateFeeQuestion = (
  statement: Statement,
  onDone: (outcome: Outcome) => void,
) => {
  const { tenant, months, rows, lateFeeAnswers } = statement
  const { id: tenantId, rules, today } = tenant
  const create = useCreateCharge(tenantId, {
    failure: { title: 'The late fee wasn’t added' },
    canRetry: true,
  })
  const remove = useDeleteLateFee(tenantId)
  const answer = useSaveLateFeeAnswer(tenantId)

  const question = lateFeeQuestion({
    rows,
    months,
    rules,
    answers: lateFeeAnswers,
    today,
  })
  if (!question) return undefined

  const { month, amountCents, text } = question
  const amount = formatCents(amountCents)
  const name = formatMonthName(month, today)

  const sayNo = (kind: LateFeeAnswer['kind'], outcome: string) => () =>
    answer.mutate(
      { kind, month },
      {
        onSuccess: () =>
          onDone({
            text: outcome,
            undo: () => forgetLateFeeAnswer(tenantId, { kind, month }),
          }),
      },
    )

  const saving = create.isPending || remove.isPending || answer.isPending

  if (question.kind === 'add')
    return {
      kind: question.kind,
      text,
      saving,
      yesLabel: 'Add late fee',
      noLabel: 'Not now',
      yes: () =>
        create.mutate(
          { type: 'lateFee', amountCents, chargedOn: today, forMonth: month },
          {
            onSuccess: ({ id }) =>
              onDone({
                text: `${amount} late fee added for ${name}.`,
                undo: () => deleteCharge(id),
              }),
          },
        ),
      no: sayNo('add', 'Not now, then. Add charge still has it.'),
    }

  const { chargeId, chargedOn } = question
  return {
    kind: question.kind,
    text,
    saving,
    yesLabel: 'Remove late fee',
    noLabel: 'Keep it',
    yes: () =>
      remove.mutate(chargeId, {
        onSuccess: () =>
          onDone({
            text: `${amount} late fee removed for ${name}.`,
            undo: () =>
              createCharge(tenantId, {
                type: 'lateFee',
                amountCents,
                chargedOn,
                forMonth: month,
              }),
          }),
      }),
    no: sayNo('remove', `The ${amount} late fee stays.`),
  }
}
