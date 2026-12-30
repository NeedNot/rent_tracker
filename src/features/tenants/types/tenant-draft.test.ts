import { expect, it } from 'vitest'
import type { TenantRules } from '../../../../worker/db/schema'
import {
  addTenantLabel,
  emptyTenantDraft,
  tenantErrors,
  tidyPhone,
  toNewTenant,
} from './tenant-draft'

const rules: TenantRules = {
  paymentOrder: 'oldestFirst',
  gracePeriodDays: 3,
  lateFeeAmount: 5000,
  lateFeeUnit: 'cents',
}
const empty = emptyTenantDraft(rules, '2026-12-21')
const draft = { ...empty, unit: ' 3A ', name: ' Maya Brooks ', rentCents: 1 }

it("starts with the group's rules", () => {
  expect(toNewTenant(draft).rules).toEqual(rules)
})

it('trims the texts and leaves out a blank contact', () => {
  expect(toNewTenant({ ...draft, email: ' ' })).toMatchObject({
    unit: '3A',
    name: 'Maya Brooks',
    contact: { email: null, phone: null },
  })
})

it('sends an empty late fee as 0', () => {
  expect(
    toNewTenant({ ...draft, lateFeeAmount: null }).rules.lateFeeAmount,
  ).toBe(0)
})

it('needs a unit, a name and a rent', () => {
  const missing = Object.entries(tenantErrors(empty)).filter(([, e]) => e)
  expect(missing.map(([key]) => key)).toEqual(['unit', 'name', 'rent'])
  expect(Object.values(tenantErrors(draft)).some(Boolean)).toBe(false)
})

it.each([
  ['maya', undefined, 'email'],
  ['maya@example.com', undefined, null],
  [undefined, '312 555 01', 'phone'],
  [undefined, '312 555 0100 9', 'phone'],
  [undefined, '312-555-0100', null],
  [undefined, '+1 (312) 555-0100', null],
])('checks the email %s and phone %s', (email = '', phone = '', wrong) => {
  const errors = Object.entries(tenantErrors({ ...draft, email, phone }))
  expect(errors.find(([, error]) => error)?.[0] ?? null).toBe(wrong)
})

it('formats only a finished phone number', () => {
  expect(tidyPhone('3125550100')).toBe('(312) 555-0100')
  expect(tidyPhone('312555010099')).toBe('312555010099')
})

it('names the tenant and unit on the button', () => {
  expect(addTenantLabel(draft)).toBe('Add Maya to 3A')
  expect(addTenantLabel({ ...draft, unit: '' })).toBe('Add Maya')
  expect(addTenantLabel(empty)).toBe('Add tenant')
})
