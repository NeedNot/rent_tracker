import { expect, it } from 'vitest'
import { dayError } from './day-error'

it('refuses a day that is missing, still to come or before 2000', () => {
  const today = '2026-12-21'
  expect(dayError(today, today)).toBeUndefined()
  expect(dayError('2000-01-01', today)).toBeUndefined()
  expect(dayError(null, today)).toBeDefined()
  expect(dayError('2026-12-22', today)).toBeDefined()
  expect(dayError('1999-12-31', today)).toBeDefined()
})
