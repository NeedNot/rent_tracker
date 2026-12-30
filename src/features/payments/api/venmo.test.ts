import { expect, it } from 'vitest'
import { withSavedMethod, withShownMethod } from './venmo'

it('shows a Venmo payment the way it was entered', () => {
  for (const note of [null, 'First half\nand more']) {
    const payment = { method: 'venmo', note } as const
    expect(withShownMethod(withSavedMethod(payment))).toEqual(payment)
  }
})

it('leaves other payments alone', () => {
  const payment = { method: 'other', note: 'Paid by Venmo' } as const
  expect(withShownMethod(withSavedMethod(payment))).toEqual(payment)
})
