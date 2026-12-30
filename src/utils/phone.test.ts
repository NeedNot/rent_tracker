import { describe, expect, it } from 'vitest'
import { formatPhone, phoneLink } from './phone'

describe('formatPhone', () => {
  it('formats partial input as it is typed', () => {
    expect(formatPhone('')).toBe('')
    expect(formatPhone('5')).toBe('(5')
    expect(formatPhone('555')).toBe('(555')
    expect(formatPhone('5551')).toBe('(555) 1')
    expect(formatPhone('555123')).toBe('(555) 123')
    expect(formatPhone('5551234')).toBe('(555) 123-4')
  })

  it('ignores non-digits and extra digits', () => {
    expect(formatPhone('555.123.4567')).toBe('(555) 123-4567')
    expect(formatPhone('(555) 123-45678')).toBe('(555) 123-4567')
    expect(formatPhone('abc')).toBe('')
  })

  it('drops a leading country code', () => {
    expect(formatPhone('+1 555 123 4567')).toBe('(555) 123-4567')
  })

  it('lets a deleted separator fall back to fewer digits', () => {
    expect(formatPhone('(555) 123-')).toBe('(555) 123')
  })
})

it('links to a call', () => {
  expect(phoneLink('(312) 555-0142')).toBe('tel:+13125550142')
})
