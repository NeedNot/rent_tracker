import { DrizzleQueryError } from 'drizzle-orm'
import { describe, expect, it } from 'vitest'
import {
  isCheckError,
  isForeignKeyError,
  isLeaseOverlapError,
} from './errors.ts'

const queryError = (cause: string, param = '') =>
  new DrizzleQueryError(
    'update "charges" set "note" = ?',
    [param],
    new Error(`D1_ERROR: ${cause}`, { cause: new Error(cause) }),
  )

const foreignKey = 'FOREIGN KEY constraint failed: SQLITE_CONSTRAINT'
const overlap = 'leases_no_overlap: SQLITE_CONSTRAINT'
const forMonthCheck =
  'CHECK constraint failed: charges_for_month_check: SQLITE_CONSTRAINT'

describe('database error matching', () => {
  it('matches the database error inside a query error', () => {
    expect(isForeignKeyError(queryError(foreignKey))).toBe(true)
    expect(isLeaseOverlapError(queryError(overlap))).toBe(true)
    expect(
      isCheckError(queryError(forMonthCheck), 'charges_for_month_check'),
    ).toBe(true)
  })

  it('ignores the same text in a bound value', () => {
    const other = 'no such table: charges: SQLITE_ERROR'

    expect(isForeignKeyError(queryError(other, foreignKey))).toBe(false)
    expect(isLeaseOverlapError(queryError(other, overlap))).toBe(false)
    expect(
      isCheckError(queryError(other, forMonthCheck), 'charges_for_month_check'),
    ).toBe(false)
  })

  it('ignores a different CHECK constraint', () => {
    expect(isCheckError(queryError(forMonthCheck), 'charges_type_check')).toBe(
      false,
    )
  })
})
