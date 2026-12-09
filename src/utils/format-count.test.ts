import { describe, expect, it } from 'vitest'
import { formatCount } from './format-count'

describe('formatCount', () => {
  it('uses the singular for one', () => {
    expect(formatCount(1, 'group')).toBe('1 group')
  })

  it('uses the plural for zero and many', () => {
    expect(formatCount(0, 'tenant')).toBe('0 tenants')
    expect(formatCount(2, 'tenant')).toBe('2 tenants')
  })

  it('accepts an irregular plural', () => {
    expect(formatCount(3, 'person', 'people')).toBe('3 people')
  })
})
