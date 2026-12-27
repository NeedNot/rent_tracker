import type { LedgerEntry } from '../../../../worker/api/schemas/ledger'

export type PaymentActor = {
  name: string
  // "2026-11-06"
  on: string
}

export type AppliedCharge = {
  charge: LedgerEntry
  appliedCents: number
  // still owed on the charge after this payment
  remainingCents: number
}

export type PaymentDetail = {
  loggedBy: PaymentActor
  editedBy: PaymentActor | null
  appliedTo: AppliedCharge[]
}

export const appliedChargeDescription = ({
  charge,
  appliedCents,
  remainingCents,
}: AppliedCharge) => {
  if (remainingCents > 0) return 'Partly paid by this payment'
  if (appliedCents < charge.amountCents) return 'Rest paid by this payment'
  return 'Paid in full by this payment'
}
