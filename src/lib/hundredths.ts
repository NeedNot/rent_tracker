// "5.25" -> 525, works for dollars -> cents and percent -> basis points
export const toHundredths = (input: string) => {
  const [whole = '', fraction = ''] = input.split('.')
  return Number(whole || 0) * 100 + Number(fraction.padEnd(2, '0').slice(0, 2))
}
