import { expect, it } from 'vitest'
import { withSavedMethod, withShownMethod } from './saved-method'

// saved on Dec 21, and read back from the ledger
const readBack = (payment: Parameters<typeof withSavedMethod>[0]) =>
  withShownMethod({ ...withSavedMethod(payment), month: '2026-12' })

it('shows a Venmo payment the way it was entered', () => {
  for (const note of [null, 'First half\nand more'])
    expect(readBack({ method: 'venmo', note, forMonth: null })).toEqual({
      method: 'venmo',
      note,
      month: '2026-12',
    })
})

it('shows a credit with the month it is for', () => {
  for (const note of [null, 'Dana left on Nov 20'])
    expect(readBack({ method: 'credit', note, forMonth: '2026-11' })).toEqual({
      method: 'credit',
      note,
      month: '2026-11',
    })
})

it('leaves other payments alone', () => {
  const payment = { method: 'other', note: 'Paid by Venmo' } as const
  expect(readBack({ ...payment, forMonth: null })).toEqual({
    ...payment,
    month: '2026-12',
  })
})
