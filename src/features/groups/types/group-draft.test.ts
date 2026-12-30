import { expect, it } from 'vitest'
import { createGroupSchema } from '../../../../worker/api/schemas/groups'
import { emptyGroupDraft, toNewGroup } from './group-draft'

const draft = { ...emptyGroupDraft(), name: ' Birch Row ', address: '  ' }

it('trims the texts and leaves out a blank address', () => {
  expect(toNewGroup(draft)).toMatchObject({ name: 'Birch Row', address: null })
})

it('starts with a late fee of 5% of the rent', () => {
  expect(toNewGroup(draft).defaultRules).toMatchObject({
    lateFeeAmount: 500,
    lateFeeUnit: 'basisPoints',
  })
})

it('sends an empty late fee as 0', () => {
  expect(
    toNewGroup({ ...draft, lateFeeAmount: null }).defaultRules.lateFeeAmount,
  ).toBe(0)
})

it('makes something the API accepts', () => {
  expect(createGroupSchema.safeParse(toNewGroup(draft)).success).toBe(true)
})
