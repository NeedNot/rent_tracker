// "5.25" -> 525, works for dollars -> cents and percent -> basis points
export const toHundredths = (input: string) => {
  const [whole = '', fraction = ''] = input.split('.')
  return Number(whole || 0) * 100 + Number(fraction.padEnd(2, '0').slice(0, 2))
}

// 525 -> "5.25", 500 -> "5"
export const fromHundredths = (value: number) => {
  const whole = Math.floor(value / 100)
  const fraction = value % 100
  return fraction === 0
    ? `${whole}`
    : `${whole}.${String(fraction).padStart(2, '0')}`
}
