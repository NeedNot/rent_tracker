import type { Lease } from '../../../../worker/api/schemas/leases'
import type { LateFeeAnswer } from '../../charges/types/late-fee-question'
import type { PaymentLog } from '../../payments/types/payment-log'
import type { Tenant } from '../../tenants/types/tenant'
import type { LedgerEntry } from './ledger-entry'
import type { RentHistory } from './rent-history'

// everything about one tenant's money
export type Statement = RentHistory & {
  tenant: Tenant
  groupName: string
  // negative is credit
  balanceCents: number
  // rent is past its days of grace
  isLate: boolean
  // oldest first
  rows: LedgerEntry[]
  leases: Lease[]
  // by the payment's id
  paymentLogs: Record<string, PaymentLog>
  lateFeeAnswers: LateFeeAnswer[]
}

// what a save did, shown for a moment with Undo
export type Outcome = {
  // "Payment cancelled. Dana owes $1,600."
  text: string
  undo: () => Promise<unknown>
}
