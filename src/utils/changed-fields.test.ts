import { describe, expect, it } from 'vitest'
import { changedFields } from './changed-fields'

describe('changedFields', () => {
  it('keeps only fields whose value changed', () => {
    expect(
      changedFields(
        { name: 'Unit 4', notes: null, depositCents: 1000 },
        { name: 'Unit 5', notes: null, depositCents: 1000 },
      ),
    ).toEqual({ name: 'Unit 5' })
  })

  it('returns nothing when no field changed', () => {
    expect(changedFields({ name: 'Unit 4' }, { name: 'Unit 4' })).toEqual({})
  })

  it('keeps a field changed to null', () => {
    expect(changedFields({ notes: 'hi' }, { notes: null })).toEqual({
      notes: null,
    })
  })

  it('compares nested objects by value regardless of key order', () => {
    expect(
      changedFields(
        { rules: { gracePeriodDays: 5, lateFeeAmount: 0 } },
        { rules: { lateFeeAmount: 0, gracePeriodDays: 5 } },
      ),
    ).toEqual({})
  })

  it('ignores undefined keys in nested objects', () => {
    expect(
      changedFields(
        { contact: { name: 'Ana' } },
        { contact: { name: 'Ana', email: undefined } },
      ),
    ).toEqual({})
  })

  it('keeps the whole nested object when part of it changed', () => {
    expect(
      changedFields(
        { rules: { gracePeriodDays: 5, lateFeeAmount: 0 } },
        { rules: { gracePeriodDays: 3, lateFeeAmount: 0 } },
      ),
    ).toEqual({ rules: { gracePeriodDays: 3, lateFeeAmount: 0 } })
  })
})
