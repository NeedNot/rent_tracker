// only the innermost cause is the database's own text; the errors around it can hold bound values
const hasErrorMessage = (err: unknown, text: string): boolean => {
  let e = err
  while (e instanceof Error && e.cause) e = e.cause
  return e instanceof Error && e.message.includes(text)
}

export const isForeignKeyError = (err: unknown) =>
  hasErrorMessage(err, 'FOREIGN KEY constraint failed')

export const isLeaseOverlapError = (err: unknown) =>
  hasErrorMessage(err, 'leases_no_overlap')

export const isCheckError = (err: unknown, constraint: string) =>
  hasErrorMessage(err, `CHECK constraint failed: ${constraint}`)
