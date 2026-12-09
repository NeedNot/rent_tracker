import { describe, expect, it } from 'vitest'
import { fromHundredths, sanitizeHundredths, toHundredths } from './hundredths'

describe('toHundredths', () => {
  it('converts whole numbers', () => {
    expect(toHundredths('50')).toBe(5000)
    expect(toHundredths('250')).toBe(25000)
  })

  it('converts decimals without float error', () => {
    expect(toHundredths('5.25')).toBe(525)
    expect(toHundredths('0.07')).toBe(7)
    expect(toHundredths('1.1')).toBe(110)
    expect(toHundredths('.5')).toBe(50)
  })

  it('drops digits past two decimals', () => {
    expect(toHundredths('5.129')).toBe(512)
  })

  it('treats empty or partial input as zero', () => {
    expect(toHundredths('')).toBe(0)
    expect(toHundredths('.')).toBe(0)
    expect(toHundredths('5.')).toBe(500)
  })
})

describe('fromHundredths', () => {
  it('drops the fraction when it is zero', () => {
    expect(fromHundredths(0)).toBe('0')
    expect(fromHundredths(5000)).toBe('50')
  })

  it('pads the fraction to two digits', () => {
    expect(fromHundredths(525)).toBe('5.25')
    expect(fromHundredths(7)).toBe('0.07')
    expect(fromHundredths(110)).toBe('1.10')
  })

  it('round-trips with toHundredths', () => {
    for (const value of [0, 7, 50, 110, 525, 25000]) {
      expect(toHundredths(fromHundredths(value))).toBe(value)
    }
  })
})

describe('sanitizeHundredths', () => {
  it('strips everything but digits and the first dot', () => {
    expect(sanitizeHundredths('$1,250')).toBe('1250')
    expect(sanitizeHundredths('1.2.3')).toBe('1.23')
  })

  it('keeps at most two decimals', () => {
    expect(sanitizeHundredths('5.129')).toBe('5.12')
    expect(sanitizeHundredths('5.')).toBe('5.')
  })

  it('keeps at most seven whole digits', () => {
    expect(sanitizeHundredths('123456789')).toBe('1234567')
    expect(sanitizeHundredths('123456789.99')).toBe('1234567.99')
  })
})
