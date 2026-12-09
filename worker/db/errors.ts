const hasErrorMessage = (err: unknown, text: string): boolean => {
  for (let e = err; e instanceof Error; e = e.cause)
    if (e.message.includes(text)) return true
  return false
}

export const isForeignKeyError = (err: unknown) =>
  hasErrorMessage(err, 'FOREIGN KEY constraint failed')

export const isLeaseOverlapError = (err: unknown) =>
  hasErrorMessage(err, 'leases_no_overlap')

export const isCheckError = (err: unknown) =>
  hasErrorMessage(err, 'CHECK constraint failed')
