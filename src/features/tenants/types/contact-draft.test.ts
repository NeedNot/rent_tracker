import { describe, expect, it } from 'vitest'
import { emptyContactDraft, toTenantContact } from './contact-draft'

describe('toTenantContact', () => {
  it('turns an empty draft into undefined', () => {
    expect(toTenantContact(emptyContactDraft)).toBeUndefined()
  })

  it('turns a whitespace-only draft into undefined', () => {
    expect(
      toTenantContact({ name: '  ', email: ' ', phone: '' }),
    ).toBeUndefined()
  })

  it('trims name, email, and phone', () => {
    expect(
      toTenantContact({
        name: ' Ada ',
        email: ' ada@example.com ',
        phone: ' 5551234567 ',
      }),
    ).toEqual({ name: 'Ada', email: 'ada@example.com', phone: '5551234567' })
  })

  it('drops a whitespace-only phone', () => {
    expect(toTenantContact({ name: 'Ada', email: '', phone: '   ' })).toEqual({
      name: 'Ada',
      email: undefined,
      phone: undefined,
    })
  })

  it('keeps a contact with only a phone', () => {
    expect(
      toTenantContact({ name: '', email: '', phone: '5551234567' }),
    ).toEqual({ name: undefined, email: undefined, phone: '5551234567' })
  })
})
