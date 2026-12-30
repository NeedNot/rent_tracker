import { expect, it } from 'vitest'
import { isSame } from './is-same'

it('compares every value', () => {
  expect(isSame({ name: '', fee: 500 }, { name: '', fee: 500 })).toBe(true)
  expect(isSame({ name: '', fee: null }, { name: '', fee: 500 })).toBe(false)
})
