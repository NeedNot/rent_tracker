import { describe, expect, it } from 'vitest'
import { toHundredths } from './hundredths'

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
