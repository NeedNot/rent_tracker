// the sheets that open over the Tenant and Ledger screens, one at a time
export type StatementSheet =
  | { name: 'more' }
  | { name: 'editContact' }
  | { name: 'setUpRent' }
  | { name: 'recordPayment' }
  | { name: 'addCharge' }
  // "2026-12"
  | { name: 'month'; month: string }
  | { name: 'payment'; id: string }
