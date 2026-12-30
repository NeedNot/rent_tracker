export const cancelReasons = [
  { value: 'loggedTwice', label: 'Logged twice' },
  { value: 'wrongTenant', label: 'Wrong tenant' },
  { value: 'bounced', label: 'Bounced' },
  { value: 'other', label: 'Other' },
] as const

export type CancelReason = (typeof cancelReasons)[number]['value']

export const reasonLabel = (reason: CancelReason) =>
  cancelReasons.find(({ value }) => value === reason)!.label
