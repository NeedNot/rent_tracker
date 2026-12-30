import { expect, it } from 'vitest'
import {
  balanceLeft,
  balanceNow,
  balanceSubtitle,
  changedBalance,
  newBalance,
} from './balance-words'

const dana = 'Dana Whitfield'

it('says what the tenant owes or has in credit', () => {
  expect(balanceSubtitle(dana, 65_000)).toBe('Dana Whitfield owes $650')
  expect(balanceSubtitle(dana, 0)).toBe('Dana Whitfield owes nothing')
  expect(balanceSubtitle(dana, -190_000)).toBe(
    'Dana Whitfield has a $1,900 credit',
  )
})

it('says where a save left the balance', () => {
  expect(balanceNow(dana, 160_000)).toBe('Dana owes $1,600.')
  expect(balanceNow(dana, 0)).toBe('Dana is settled.')
  expect(balanceNow(dana, -30_000)).toBe('Dana has a $300 credit.')
})

it('says what a payment or a charge will do', () => {
  expect(balanceLeft(dana, 35_000).join('')).toBe('Dana will still owe $350.')
  expect(balanceLeft(dana, 0).join('')).toBe('Dana will owe $0 after this.')
  expect(newBalance(dana, 77_000).join('')).toBe(
    'Dana will owe $770 after this.',
  )
  expect(newBalance(dana, -30_000).join('')).toBe(
    'Dana will have a $300 credit after this.',
  )
})

it('compares the balance before and after a change', () => {
  const change = (oldCents: number, newCents: number) =>
    changedBalance(dana, oldCents, newCents).join('')

  expect(change(65_000, 85_000)).toBe('Dana will owe $850, not $650.')
  expect(change(65_000, 65_000)).toBe('Dana will still owe $650.')
  expect(change(0, 0)).toBe('Dana will owe $0, as before.')
  expect(change(5_000, -30_000)).toBe(
    'Dana will have a $300 credit, not owe $50.',
  )
  expect(change(-30_000, 5_000)).toBe(
    'Dana will owe $50, not have a $300 credit.',
  )
  expect(change(-30_000, -10_000)).toBe(
    'Dana will have a $100 credit, not $300.',
  )
})
