import { expect, it } from 'vitest'
import { joinSummaries, sumGroups } from './group-summary'

const maple = {
  unitCount: 8,
  vacantCount: 1,
  rentCents: 1065000,
  collectedCents: 800000,
  owedCents: 275000,
  lateFeeCents: 10000,
}

it('joins groups with their summaries and counts a missing one as empty', () => {
  const groups = joinSummaries(
    [
      { id: 'new', name: 'Birch Row' },
      { id: 'maple', name: 'Maple Court' },
    ],
    [{ groupId: 'maple', ...maple }],
  )

  expect(groups).toEqual([
    expect.objectContaining({ id: 'new', unitCount: 0, owedCents: 0 }),
    { id: 'maple', name: 'Maple Court', ...maple },
  ])
  expect(sumGroups([...groups, maple])).toEqual({
    rentCents: 2130000,
    collectedCents: 1600000,
    owedCents: 550000,
    lateFeeCents: 20000,
  })
})
