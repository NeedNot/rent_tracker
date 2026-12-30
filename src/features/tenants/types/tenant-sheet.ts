// the sheets that open over the Tenant screen, one at a time
export type TenantSheet =
  | { name: 'more' }
  | { name: 'editContact' }
  | { name: 'setUpRent' }
  | { name: 'recordPayment' }
  | { name: 'addCharge' }
  | { name: 'refundCredit' }
  // "2026-12"
  | { name: 'month'; month: string }
  | { name: 'entry'; id: string | null; date: string }
