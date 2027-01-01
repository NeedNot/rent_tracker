import type {
  DaysLeft,
  DaysNotCovered,
  LooseEnd,
} from '../../leases/types/loose-ends'

// the sheets that open over the screens about one tenant, one at a time
export type StatementSheet =
  | { name: 'more' }
  | { name: 'editContact' }
  | { name: 'setUpRent' }
  | { name: 'recordPayment'; daysLeft?: DaysLeft }
  | { name: 'addCharge'; daysNotCovered?: DaysNotCovered }
  // "2026-12"
  | { name: 'month'; month: string }
  | { name: 'payment'; id: string }

// a credit for days that were charged, a charge for days that weren't
export const settleSheet = (end: LooseEnd): StatementSheet =>
  end.type === 'daysLeft'
    ? { name: 'recordPayment', daysLeft: end }
    : { name: 'addCharge', daysNotCovered: end }
