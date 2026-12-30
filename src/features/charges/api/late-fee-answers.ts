// STUB: see UI_STUBS.md
import { useQuery } from '@tanstack/react-query'
import { ledgerKey } from '../../ledger/api/get-ledger'
import { useLedgerSave } from '../../ledger/api/use-ledger-save'
import type { LateFeeAnswer } from '../types/late-fee-question'

// forgotten when the page reloads
const answers = new Map<string, LateFeeAnswer[]>()

const getAnswers = async (tenantId: string) => answers.get(tenantId) ?? []

const others = (tenantId: string, { kind, month }: LateFeeAnswer) =>
  (answers.get(tenantId) ?? []).filter(
    (answer) => answer.kind !== kind || answer.month !== month,
  )

export const saveLateFeeAnswer = async (
  tenantId: string,
  answer: LateFeeAnswer,
) => {
  answers.set(tenantId, [...others(tenantId, answer), answer])
}

export const forgetLateFeeAnswer = async (
  tenantId: string,
  answer: LateFeeAnswer,
) => {
  answers.set(tenantId, others(tenantId, answer))
}

// the questions about late fees that were answered with no
export const useLateFeeAnswers = (tenantId: string) => {
  return useQuery({
    queryKey: [...ledgerKey(tenantId), 'late-fee-answers'],
    queryFn: () => getAnswers(tenantId),
    enabled: tenantId !== '',
  })
}

export const useSaveLateFeeAnswer = (tenantId: string) =>
  useLedgerSave(tenantId, {
    mutationFn: (answer: LateFeeAnswer) => saveLateFeeAnswer(tenantId, answer),
    failure: { title: 'Your answer wasn’t saved' },
    canRetry: true,
  })
